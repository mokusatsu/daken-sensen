module.exports = ["index.html", "debug", "game", "tools/game", "tools/stage-map", "tools/typing",
  "tools/battle-engine.cjs", "start-game.bat", "package.json", "package-lock.json",
  ".gitattributes", ".githooks", "tools/check-game-release.cjs", "tools/game-release-scope.cjs", "AGENTS.md",
  // 共用ビルダーは含め、デモだけで使う入力・生成ツールを個別に除く。
  ...["preview-map.template.html",
    "build-inner-solar.cjs", "inner-solar-globe.template.html", "inner-solar-sources.py", "inner-solar.json",
    "build-outer-solar.cjs", "outer-solar-globe.template.html", "outer-solar-sources.py", "outer-solar.json",
    "build-milky-way.cjs", "milky-way-globe.template.html", "milky-way-sources.py", "milky-way.json",
  ].map(file => ":(exclude)tools/stage-map/" + file)];
