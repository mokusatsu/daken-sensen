"use strict";

registerJapanFieldRevision("gunma", base => {
  const wallOffset = 29;
  return withJapanFortEntrance({
    ...base,
    props: base.props.map(prop => {
      if (prop.label === "蒸気釜所と煙突") {
        return {...prop, at: [[-490, -269, 1.25, 39]]};
      }
      if (prop.label === "製糸場口のれんが塀") {
        return {...prop, runs: prop.runs.map(run => run.map(([side, depth]) =>
          [side - .629 * wallOffset, depth + .777 * wallOffset]))};
      }
      return prop;
    }),
  }, 59);
});
