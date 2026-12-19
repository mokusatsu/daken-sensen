"""数字譜から試聴用MP3と曲目を生成する。使い方は docs/scene-bgm.md を参照。"""

import argparse
import base64
import json
import math
import random
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
from pathlib import Path
from zlib import crc32

import numpy as np

sys.dont_write_bytecode = True
from bgm_scores import PICKS, SCENES, MAP_DEMOS, REGIONAL_SCORES, PREVIEW_SCENES, PREVIEW_MAP_DEMOS

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "preview/media/bgm"
RATE = 44100
PPQ = 480

# General MIDI のプログラム番号（0始まり）
VOICES = {
    "surf": (27, "クリーンギター"),
    "sitar": (104, "シタール"), "dulcimer": (15, "ダルシマー"),
    "piano": (0, "ピアノ"), "rhodes": (4, "エレピ"), "clav": (7, "クラビネット"),
    "celesta": (8, "チェレスタ"), "vibes": (11, "ビブラフォン"), "marimba": (12, "マリンバ"),
    "organ": (19, "パイプオルガン"), "accordion": (21, "アコーディオン"),
    "harmonica": (22, "ハーモニカ"), "guitar": (24, "ガットギター"),
    "steel": (25, "アコースティックギター"), "overdrive": (29, "エレキギター"),
    "upright": (32, "コントラバス"), "fingerbass": (33, "指弾きベース"),
    "pickbass": (34, "ピックベース"), "synthbass": (38, "シンセベース"),
    "cello": (42, "チェロ"), "pizz": (45, "ピチカート"), "harp": (46, "ハープ"),
    "strings": (48, "ストリングス"), "trumpet": (56, "トランペット"),
    "trombone": (57, "トロンボーン"), "mute": (59, "ミュートトランペット"),
    "horn": (60, "ホルン"), "brass": (61, "ブラス"), "synthbrass": (62, "シンセブラス"),
    "sax": (66, "テナーサックス"), "oboe": (68, "オーボエ"), "bassoon": (70, "ファゴット"),
    "clarinet": (71, "クラリネット"), "flute": (73, "フルート"), "shaku": (77, "尺八"),
    "square": (80, "矩形波リード"), "banjo": (105, "バンジョー"),
    "shamisen": (106, "三味線"), "koto": (107, "箏"), "kalimba": (108, "カリンバ"),
    "fiddle": (110, "フィドル"), "agogo": (113, "アゴゴ"),
}
SCALES = {
    "major": (0, 2, 4, 5, 7, 9, 11), "minor": (0, 2, 3, 5, 7, 8, 10),
    "dorian": (0, 2, 3, 5, 7, 9, 10), "mixolydian": (0, 2, 4, 5, 7, 9, 10),
    "lydian": (0, 2, 4, 6, 7, 9, 11), "phrygian": (0, 1, 3, 5, 7, 8, 10),
}
BASS = {
    "dashi": "pizz", "breaker": "pickbass", "strata": "cello",
    "haze": "cello", "chamber": "cello", "anthem": "cello", "call": "pickbass",
    "march": "upright", "parade": "pickbass", "waltz": "upright", "folk": "upright", "swing": "upright",
    "matsuri": "pizz", "gallop": "pickbass", "drive": "pickbass",
    "ostinato": "synthbass", "pocket": "fingerbass",
    "highlife": "fingerbass", "sahel": "upright", "mbira": "fingerbass", "drumcall": "upright",
}


def scale_note(tonic, scale, degree):
    octave, step = divmod(degree - 1, 7)
    return tonic + 12 * octave + scale[step]


def in_register(note, bottom):
    return bottom + (note - bottom) % 12


def voicing(chord, previous):
    """近い転回形へ動かし、伴奏を主旋律の下に収める。"""
    center = 60
    choices = []
    for start in range(len(chord)):
        notes = chord[start:] + [n + 12 for n in chord[:start]]
        for octave in (-24, -12, 0, 12):
            candidate = [n + octave for n in notes]
            if 48 <= candidate[0] and candidate[-1] <= 76:
                choices.append(candidate)
    return min(choices, key=lambda c: abs(sum(c) / len(c) - center) * 1.2
               + sum(abs(a - b) for a, b in zip(c, previous)))


def melody_notes(bar, width):
    units = re.findall(r"[#b]?[1-7][',]*|[-.]", bar)
    if "".join(units) != bar or len(units) != width or units[0] == "-":
        raise ValueError(f"音数の合わない小節 {bar}（8分音符 {width} 個）")
    notes = []
    for pos, unit in enumerate(units):
        if unit in (".", "-"):
            continue
        length = 1
        while pos + length < width and units[pos + length] == "-":
            length += 1
        degree = int(unit.strip("#b',")) + 7 * (unit.count("'") - unit.count(","))
        notes.append((pos, length, degree, int("#" in unit) - int("b" in unit)))
    return notes


def arrange(scene, song):
    numerator, denominator = map(int, song.meter.split("/"))
    width = numerator * 8 // denominator
    tonic = (int(song.key[-1]) + 1) * 12 + dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)[song.key[0]]
    tonic += song.key.count("#") - song.key.count("b")
    scale = SCALES[song.mode]
    melody = [melody_notes(bar, width) for bar in song.melody.split("|")]
    roots = song.chords.split()
    assert len(roots) == len(melody)
    total_bars = len(roots) * (2 if scene.loop else 1)
    total_ticks = total_bars * width * PPQ // 2
    tempo = round(60_000_000 / song.bpm)
    duration = total_ticks / PPQ * tempo / 1_000_000
    rng = random.Random(crc32(song.title.encode()))
    feel = song.feel
    lead, comp, answer = song.voices.split()
    events = [(0, bytes([0xff, 0x51, 3]) + tempo.to_bytes(3, "big")),
              (0, bytes([0xff, 0x58, 4, numerator, int(math.log2(denominator)), 24, 8]))]
    voices = [lead, answer, comp, BASS[feel]]
    for channel, (name, volume, pan, room) in enumerate(zip(
            voices, [101, 77, 74, 85], [61, 83, 46, 63], [35, 39, 28, 12])):
        events.extend((0, bytes(message)) for message in [
            [0xc0 + channel, VOICES[name][0]], [0xb0 + channel, 7, volume],
            [0xb0 + channel, 10, pan], [0xb0 + channel, 91, room],
        ])
    events.append((0, bytes([0xb9, 7, 76])))
    swing = {"swing": .30, "pocket": .10}.get(feel, 0)

    def tick(eighth):
        phase = eighth % 2
        return round((eighth + swing * min(phase, 2 - phase)) * PPQ / 2)

    def note(channel, when, length, pitch, velocity):
        begin = max(0, tick(bar * width + when))
        end = min(total_ticks, tick(bar * width + when + length))
        if end <= begin:
            return
        velocity = min(124, max(1, velocity + rng.randint(-3, 3)))
        events.append((begin, bytes([0x90 + channel, pitch, velocity])))
        events.append((end, bytes([0x80 + channel, pitch, 0])))

    previous = []
    for bar in range(total_bars):
        idx = bar % len(roots)
        root = int(roots[idx].rstrip("!"))
        full = bar >= len(roots) or not scene.loop
        lift = (idx >= 4) + full
        final = not scene.loop and bar == total_bars - 1 and feel not in ("call", "drumcall")
        harmony = [scale_note(tonic, scale, root + k) for k in (0, 2, 4)]
        if roots[idx].endswith("!"):
            harmony[1] = harmony[0] + 4
            harmony[2] = harmony[0] + 7
        if feel in ("swing", "pocket", "haze", "highlife") and not final:
            harmony.append(scale_note(tonic, scale, root + 6))
        chord = voicing(harmony, previous)
        previous = chord
        bass = in_register(harmony[0], 34 if feel == "drive" else 36)
        # 6/8は2拍、7/8は2+2+3、5/4の増援曲は3+3+2+2で刻む。
        pulses = {"6/8": [0, 3], "7/8": [0, 2, 4], "12/8": [0, 3, 6, 9], "5/4": [0, 3, 6, 8]}.get(
            song.meter, list(range(0, width, 2)))

        def block(pos, length, strength, pitches=None, spread=.014):
            for step, pitch in enumerate(chord if pitches is None else pitches):
                note(2, pos + spread * step, length, pitch, strength - step)

        for pos, length, degree, alter in melody[idx]:
            pitch = scale_note(tonic, scale, degree) + alter
            strong = pos in pulses
            velocity = 83 + 4 * lift + 6 * strong - (3 if feel == "haze" else 0)
            if feel == "breaker" and lead == "surf" and length >= 3:
                for step in range(length * 2):
                    note(0, pos + step * .5, .42, pitch, velocity - (step % 2)*14)
            elif feel == "dashi" and lead == "flute" and length >= 2 and strong and idx % 2 == 0:
                note(0, pos, .16, scale_note(tonic, scale, degree + 1), velocity - 10)
                note(0, pos + .17, length * .95 - .17, pitch, velocity)
            else:
                note(0, pos, length * (.95 if length > 1 else .85), pitch, velocity)
            # 後半では長い音に別の楽器が応え、短いフレーズには余白を残す。
            if (full or idx % 4 == 3) and length >= 3 and feel not in ("call", "drumcall"):
                reply = min(chord, key=lambda n: abs(n - (pitch - 5)))
                note(1, pos + .65, length - .82, reply, 69 + lift * 3)
            elif full and idx in (4, 6) and pos in pulses:
                note(1, pos + .035, length * .73, scale_note(tonic, scale, degree - 2), 63)

        if final:
            block(0, width - .16, 70, spread=.055)
            note(3, 0, width - .24, bass, 77)
            continue
        if feel in ("call", "drumcall"):
            for p in pulses:
                block(p, .47 + p * .10, 68 + p * 3, spread=.016)
                note(3, p, .72, bass + (12 if p == 4 else 0), 83)
                drum = (64 if p == 0 else 63 if p == 2 else 62) if feel == "drumcall" else (45 if lead == "shamisen" else 37)
                note(9, p, .32, drum, 64 + 4 * p)
                if feel == "drumcall":
                    note(9, p + .5, .18, 67 if p < 4 else 68, 52 + 4 * p)
                    if p == pulses[-1]:
                        note(1, p + .08, 1.1, harmony[0] + 12, 66)
        elif feel == "dashi":
            # 山車の掛け合い。三味線の撥と鉦をずらし、笛の切れ目で返す。
            for pos in (0, 3, 4, 6.5):
                note(3, pos, .86, bass + (7 if pos in (3, 6.5) else 0), 88)
            for j, pos in enumerate((0, 1.5, 2, 3.5, 5, 6, 7.5) if idx % 2 else (0, 1, 2.5, 3, 4, 5.5, 7)):
                note(2, pos, .41, chord[(0, 2, 0, 1, 0, 2, 1)[j]], 82 if pos in pulses else 67)
            for pos, drum, vel in [(0, 41, 98), (1.5, 48, 68), (2, 56, 54), (3, 45, 82),
                                   (4, 41, 91), (5, 76, 60), (6.5, 56, 56), (7, 48, 74)]:
                note(9, pos, .28, drum, vel)
            if idx % 4 == 3:
                for j in range(4):
                    note(9, 6 + j * .5, .25, 50-j, 65 + 7*j)
            elif full and idx % 2:
                for j, pitch in enumerate(reversed(chord)):
                    note(1, 5 + j, .72, pitch, 74)
        elif feel == "breaker":
            # 低弦を細かく刻み、波頭でスネアとギターを合わせる。
            for pos, offset in enumerate((0, 0, 7, 12, 0, 7, 12, 7)):
                note(3, pos, .83 if pos % 2 == 0 else .52, bass+offset, 88 if pos in (0,4) else 74)
                note(9, pos, .24, 46 if pos == 7 and full else 42, 54 if pos % 2 else 45)
            for pos in (0, 3, 4, 5.5):
                note(9, pos, .32, 36, 93)
            for pos in (2, 6):
                note(9, pos, .36, 38, 91)
            for pos in (1, 2.5, 4.5, 6, 7):
                block(pos, .39, 62, chord[:2], .03)
            if idx % 4 == 3:
                for j in range(4):
                    note(9, 6+j*.5, .28, (50,48,45,43)[j], 75+j*4)
            if idx % 4 == 0:
                note(9, 0, .9, 49, 62)
        elif feel == "strata":
            # 6/8の大きな二拍に、三拍で上る石の響きを重ねる。
            note(3, 0, 2.8, bass, 80)
            note(3, 3, 2.75, bass+7, 72)
            for pos, step in enumerate((0, 1, 2, 1, 2, 0)):
                note(2, pos, .88, chord[step]+(12 if pos == 5 else 0), 69 if pos in pulses else 58)
            for pos in (0, 2, 4):
                if full or idx % 2:
                    note(1, pos+.06, 1.6, chord[pos//2]+12, 56+pos)
            note(9, 0, .5, 41, 80)
            note(9, 3, .5, 45, 70)
            if scene.group == "戦闘":
                for pos in (1, 2.5, 4, 5):
                    note(9, pos, .3, 48 if pos < 3 else 50, 65)
        elif feel == "haze":
            block(0, width - .2, 54, spread=.18)
            note(3, 0, width - .45, bass, 60)
            note(1, width * .56, width * .34, chord[-1] + 12, 52)
        elif feel in ("folk", "chamber", "ostinato", "matsuri"):
            picking = (0, 2, 1, 2, 0, 1, 2, 1) if bar % 2 == 0 else (0, 1, 2, 1, 2, 0, 1, 2)
            for pos in range(width):
                if (feel == "chamber" and pos % 2) or (feel == "folk" and not full and pos % 4 == 3):
                    continue
                pitch = chord[picking[pos % len(picking)]]
                if feel == "matsuri" and pos % 3 == 0:
                    pitch = in_register(harmony[0], 51)
                note(2, pos + (.035 if pos else 0), 1.6 if feel == "chamber" else .80,
                     pitch, 58 + 10 * (pos in pulses) + lift * 2)
            note(3, 0, width * .42, bass, 77)
            note(3, pulses[len(pulses) // 2], width * .30, bass + 7, 69)
        elif feel in ("waltz", "march", "gallop"):
            note(3, 0, 1.55, bass, 78)
            if song.meter == "6/8":
                note(3, 3, 1.34, bass + 7, 72)
                for pos in [1, 4, 5] if full else [1, 4]:
                    block(pos, .78, 65 + 2 * lift)
            else:
                for i, p in enumerate(pulses[1:], 1):
                    if i == 2 and width >= 8:
                        note(3, p, 1.5, bass + 7, 74)
                    else:
                        block(p, 1.2 if feel == "waltz" else .77, 65 + lift)
        elif feel in ("swing", "pocket"):
            next_root = int(roots[(idx + 1) % len(roots)].rstrip("!"))
            target = in_register(scale_note(tonic, scale, next_root), 36)
            if feel == "swing":
                for p, pitch in zip(pulses, [bass, bass + harmony[1] - harmony[0], bass + 7, target - 1]):
                    note(3, p, 1.68, pitch, 78 - (2 if p % 4 else 0))
                for pos in ([1, 4, 7] if bar % 2 == 0 else [2, 5]):
                    block(pos, .87 if pos % 2 else 1.36, 64 + lift)
            else:
                for p, length, pitch in [(0, 1.7, bass), (3, .65, bass + 12), (4.5, 1, bass + 7), (7, .64, target - 1)]:
                    note(3, p, length, pitch, 79)
                for pos in ([1, 3.5, 6] if bar % 2 == 0 else [1.5, 4, 6.5]):
                    block(pos, .69, 65 + lift)
        elif feel == "parade":
            note(3, 0, 2.6, bass, 92)
            note(3, 4, 1.5, bass + 7, 85)
            note(3, 6, 1.7, bass, 81)
            for pos, length, accent in [(0, 2.6, 78), (3, .8, 68), (4, 1.5, 80), (6, 1.3, 73)]:
                block(pos, length, accent)
            for pos in (0, 4):
                note(9, pos, .5, 36, 91)
            for pos in (2, 3.5, 6, 7, 7.5) if bar % 2 else (2, 6, 7.5):
                note(9, pos, .25, 38, 86 if pos in (2, 6) else 56)
            if full and idx in (0, 4):
                note(9, 0, 1.2, 49, 63)
        elif feel == "drive":
            power = [in_register(harmony[0], 47), in_register(harmony[0], 47) + 7]
            for pos in (0, 1, 3, 4, 6):
                block(pos, 1.5 if pos in (4, 6) else .66, 77, power)
            for pos in range(width):
                note(3, pos, .85, bass + (12 if pos == 7 else 0), 79 + 6 * (pos in pulses))
        elif feel == "anthem":
            block(0, width * .67, 68, spread=.035)
            block(pulses[-1], 1.7, 64)
            note(3, 0, width * .62, bass, 80)
            note(3, pulses[-1], 1.6, bass + 7, 73)
        elif feel == "highlife":
            for pos, length, pitch in [(0, 1.4, bass), (2.5, .8, bass + 7), (4, 1.35, bass + 12), (6.5, 1.1, bass + 7)]:
                note(3, pos, length, pitch, 83)
            for i, pos in enumerate((.5, 1.5, 3, 4.5, 5.5, 7)):
                note(2, pos, .58, chord[(i + bar) % 4], 65 + lift * 2 + 6 * (i % 3 == 1))
                if i in (1, 3, 5):
                    note(2, pos + .04, .52, chord[(i + bar + 2) % 4], 60)
        elif feel == "sahel":
            note(3, 0, 2.2, bass, 82)
            note(3, 3, 1.4, bass + 7, 72)
            picking = (0, 2, 1, 2, 0, 1) if bar % 2 == 0 else (0, 1, 2, 0, 2, 1)
            for pos, index in enumerate(picking):
                note(2, pos + (.045 if pos % 3 else 0), .83, chord[index], 61 + lift * 2 + 9 * (pos % 3 == 0))
        elif feel == "mbira":
            for pos, pitch in zip((0, 3, 6, 9.5), (bass, bass + 7, bass + 12, bass + 7)):
                note(3, pos, 1.7, pitch, 78)
            picking = (0, 2, 1, 0, 2, 1, 2, 0)
            for i, pos in enumerate((0, 2, 3, 5, 6, 8, 9, 11)):
                note(2, pos, .84, chord[picking[(i + bar % 2) % 8]], 63 + lift * 2 + 8 * (pos % 3 == 0))

        if feel in ("swing", "pocket", "drive", "ostinato", "gallop", "march", "matsuri", "anthem",
                    "highlife", "sahel", "mbira"):
            percussion(bar, width, pulses, feel, full, note)
    return events, total_ticks, duration


def percussion(bar, width, pulses, feel, full, note):
    def hit(pos, key, velocity):
        note(9, pos, .32, key, velocity)

    if feel == "highlife":
        for pos in (0, 4):
            hit(pos, 36, 80)
        for i, pos in enumerate((1, 3.5, 5, 7)):
            hit(pos, 63 if i % 2 == 0 else 62, 74)
        for pos in ((0, 3, 6) if bar % 2 == 0 else (2, 4)):
            hit(pos, 67 if bar % 2 == 0 else 68, 65)
        for pos in (1.5, 3, 5.5, 7):
            hit(pos, 69, 53)
        return
    if feel == "sahel":
        for pos in (0, 3):
            hit(pos, 64, 91 if pos == 0 else 78)
        for pos in ((1, 2.5, 4, 5) if bar % 2 == 0 else (1.5, 2, 4.5, 5)):
            hit(pos, 62 if pos < 3 else 63, 72)
        for pos in (0, 2, 4):
            hit(pos, 67, 56)
        return
    if feel == "mbira":
        for pos in (0, 3, 6, 9):
            hit(pos, 64, 77 if pos % 6 == 0 else 68)
        for pos in (1, 4, 7, 10):
            hit(pos, 62, 69)
        for i, pos in enumerate((0, 2, 4, 5, 7, 9, 11)):
            hit(pos, 67 if i % 2 == 0 else 68, 59)
        for pos in (2, 5, 8, 11):
            hit(pos, 70, 47)
        return
    if feel == "matsuri":
        for i, pos in enumerate(pulses):
            hit(pos, 41 if i == 0 else 45, 86 - i * 3)
            hit(pos + 1, 76, 57)
        if bar % 4 == 3:
            hit(width - 1.5, 48, 76)
            hit(width - .5, 50, 83)
        return
    if feel == "anthem":
        hit(0, 41, 68 if bar % 4 else 83)
        if bar % 4 == 3:
            hit(width - 1, 47, 74)
        return
    for i, pos in enumerate(pulses):
        backbeat = i % 2 == 1
        hit(pos, (37 if feel == "swing" else 38) if backbeat else 36,
            (78 if backbeat else 86) - (14 if feel in ("swing", "ostinato") else 0))
    for pos in range(width):
        if feel in ("march", "gallop") and pos % 2 == 0:
            continue
        if feel == "march":
            hit(pos, 38, 43 if pos < width - 1 else 52)
        else:
            hit(pos, 51 if feel == "swing" else 42, 53 + 8 * (pos % 2 == 0))
    if full and bar % 4 == 3:
        for pos, key, velocity in [(width - 1.5, 38, 56), (width - 1, 47, 65), (width - .5, 45, 72)]:
            hit(pos, key, velocity)


def variable_length(value):
    result = [value & 0x7f]
    while value > 0x7f:
        value >>= 7
        result.append(0x80 | value & 0x7f)
    return bytes(reversed(result))


def midi_file(events, end_tick):
    track = bytearray()
    last = 0
    # Stable sort preserves the channel setup at tick zero and note-off before a repeated note.
    for when, message in sorted(events, key=lambda event: event[0]):
        track += variable_length(when - last) + message
        last = when
    track += variable_length(end_tick - last) + b"\xff\x2f\x00"
    return b"MThd" + struct.pack(">IHHH", 6, 0, 1, PPQ) + b"MTrk" + struct.pack(">I", len(track)) + track


def render_song(scene, song, suffix, work, args):
    events, ticks, seconds = arrange(scene, song)
    midi, wav = work / "score.mid", work / "take.wav"
    # Keep releases and room reflections after the last bar for the circular mix.
    midi.write_bytes(midi_file(events, ticks + PPQ * 7))
    subprocess.run([args.fluidsynth, "-niq", "-r", str(RATE), "-g", ".45", "-T", "wav", "-O", "s16",
                    "-F", str(wav), str(args.soundfont), str(midi)], check=True)
    with wave.open(str(wav), "rb") as reader:
        assert (reader.getframerate(), reader.getnchannels(), reader.getsampwidth()) == (RATE, 2, 2)
        source = np.frombuffer(reader.readframes(reader.getnframes()), dtype="<i2").reshape(-1, 2) / 32768.0
    frames = round(seconds * RATE)
    if scene.loop:
        clip = source[:frames].copy()
        tail = source[frames:frames + min(frames, RATE * 3)]
        clip[:len(tail)] += tail * np.linspace(1, 0, len(tail))[:, None] ** .5
    else:
        release = {"countdown": 0, "evolution": .6}.get(scene.slug.split("-")[0], 1.4)
        clip = source[:frames + round(release * RATE)].copy()
        fade = min(round(RATE * .35), max(round(RATE * .06), round(release * RATE)))
        clip[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2

    # One fixed gain per song keeps its dynamics and its loop boundary intact.
    pcm = clip.astype("<f4").tobytes()
    input_args = [args.ffmpeg, "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "pipe:0"]
    measure = subprocess.run([*input_args, "-af", "loudnorm=print_format=json",
                              "-f", "null", "-"], input=pcm, capture_output=True, check=True)
    log = measure.stderr.decode(errors="replace")
    stats = json.loads(log[log.rindex("{"):log.rindex("}") + 1])
    target = -21 if scene.slug in ("pause", "defeat") else -18.5
    level, peak = float(stats["input_i"]), float(stats["input_tp"])
    assert math.isfinite(level) and math.isfinite(peak), song.title
    gain = min(target - level, -2.3 - peak)
    filename = f"{scene.slug}-{suffix}.mp3"
    subprocess.run([*input_args, "-loglevel", "error", "-af", f"volume={gain:.3f}dB",
                    "-c:a", "libmp3lame", "-q:a", "4", "-metadata", f"title={song.title}",
                    "-metadata", "album=打鍵戦線", "-y", str(OUTPUT / filename)], input=pcm, check=True)
    envelope = np.array([np.sqrt(np.mean(part ** 2)) for part in np.array_split(clip, 112)])
    envelope = np.clip(np.rint(envelope / envelope.max() * 100), 0, 100).astype(int)
    return dict(title=song.title, bpm=song.bpm, meter=song.meter, seconds=round(len(clip) / RATE, 3),
                voices=[VOICES[name][1] for name in song.voices.split()], file=filename, wave=envelope.tolist())


def publish_picks(entries):
    entries = {key: item for key, item in entries.items() if key not in {s.slug for s in [*PREVIEW_SCENES, *PREVIEW_MAP_DEMOS]}}
    assert set(PICKS) == {scene.slug for scene in [*SCENES, *MAP_DEMOS]} == set(entries)
    (ROOT / "game/bgm-plan.js").write_text("const bgmPlan = " + json.dumps(PICKS, indent=2) + ";\n", encoding="utf-8")
    destination = ROOT / "game/media/bgm"
    destination.mkdir(parents=True, exist_ok=True)
    results = {"victory", "defeat", "drill-score", "unlock", "finale"}
    for key, pick in PICKS.items():
        entry = entries[key]
        if key in results:
            # 結果曲はSEと同じWeb Audioの時計で鳴らす。file:// でも読める形式にする。
            for letter, track in zip("ABC", entry["tracks"]):
                if letter != pick and key not in ("victory", "defeat"):
                    continue
                folder = destination if letter == pick else OUTPUT / "alternates"
                folder.mkdir(parents=True, exist_ok=True)
                name = Path(track["file"]).stem
                data = base64.b64encode((OUTPUT / track["file"]).read_bytes()).decode("ascii")
                (folder / (name + ".js")).write_text(f'ResultMusic.register("{name}","{data}");\n', encoding="ascii")
        else:
            for country, letter in (pick.items() if isinstance(pick, dict) else [("japan", pick)]):
                edition = entry.get(country, entry)
                track = edition["tracks"]["ABC".index(letter)]
                name = key + ("-" + country if country != "japan" else "") + ".mp3"
                shutil.copyfile(OUTPUT / track["file"], destination / name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--soundfont", type=Path, help="GeneralUser-GS.sf2")
    parser.add_argument("--fluidsynth", default="fluidsynth")
    parser.add_argument("--ffmpeg", default="ffmpeg")
    scores = [*SCENES, *PREVIEW_SCENES, *MAP_DEMOS, *PREVIEW_MAP_DEMOS, *(s for region in REGIONAL_SCORES.values() for s in region.values())]
    parser.add_argument("--demo-only", action="store_true", help="試聴室の録音と曲目を更新する")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--scene", nargs="+", choices=[s.slug for s in scores], help="録音を更新するシーン")
    mode.add_argument("--picks-only", action="store_true", help="録音済みの採用曲を本編へ反映する")
    args = parser.parse_args()
    OUTPUT.mkdir(parents=True, exist_ok=True)
    catalog_file = OUTPUT / "catalog.js"
    previous = {}
    if args.scene or args.picks_only:
        catalog = json.loads(catalog_file.read_text(encoding="utf-8").removeprefix("const bgmCatalog = ").strip().removesuffix(";"))
        if args.picks_only:
            publish_picks({item["id"]: item for item in catalog})
            return
        for item in catalog:
            previous[item["id"]] = item["tracks"]
            for country in REGIONAL_SCORES:
                if country in item:
                    previous[item[country]["id"]] = item[country]["tracks"]
    entries = {}
    if not args.soundfont:
        parser.error("録音には --soundfont が必要です")
    scratch = ROOT / ".codex-temp"
    scratch.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch, prefix="bgm-render-") as tmp:
        for scene in scores:
            assert len(scene.songs) == 3 and (ROOT / "game/media" / scene.cover).is_file(), scene.slug
            if not args.scene or scene.slug in args.scene:
                tracks = [render_song(scene, song, suffix, Path(tmp), args) for song, suffix in zip(scene.songs, "abc")]
                print(scene.slug, flush=True)
            else:
                tracks = previous[scene.slug]
                assert [t["title"] for t in tracks] == [s.title for s in scene.songs], scene.slug
            entries[scene.slug] = dict(id=scene.slug, name=scene.name, group=scene.group, setting=scene.setting,
                                       cover=scene.cover, loop=scene.loop, tracks=tracks)
    for country, region in REGIONAL_SCORES.items():
        for key, score in region.items():
            entries[key][country] = entries.pop(score.slug)
    catalog = []
    for scene in [*SCENES, *PREVIEW_SCENES]:
        catalog.append(entries[scene.slug])
        if scene.slug == "america":
            catalog.extend(entries[demo.slug] for demo in [*MAP_DEMOS, *PREVIEW_MAP_DEMOS])
    encoded = json.dumps(catalog, ensure_ascii=False, separators=(",", ":"))
    catalog_file.write_text("const bgmCatalog = " + encoded + ";\n", encoding="utf-8")
    if not args.demo_only:
        publish_picks(entries)


if __name__ == "__main__":
    main()
