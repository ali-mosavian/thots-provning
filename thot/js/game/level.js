// Helpers for writing a level. A level is data:
//   { id, name, title, prize, chambers: [chamber…], trial: chamber }   (`prize` is what the trial is played for; levels/index.js adds the side rooms)
// and a chamber is { id, title, skill, explain, script }, where script is a list of [command, arguments].
// Commands: memory · pretest {skill, level, count} · show {problem: [method, …numbers], intro}
//           guide {skill, level} · doors {tasks: [[skill, level], …], way: [kind, …]} · gate · climb {steps} · ascend · vault
// `way` names what stands in front of each task: door · bars · bridge · stones · lift (game/obstacles.js). A door where it names none.
// Lifts named one after another ride the same shaft, one landing down for each.
// A chamber marked `numerals` writes each task's numbers at its obstacle in Egyptian signs and counts the column being
// worked in them. One marked `dark` has dead wall torches that catch as its obstacles are won, and is hushed.
// Any command takes `unless: 'flag'` and is skipped when that flag is set; pretest sets `knows`.

// The usual chamber: review, check what is known, show, work one together, own doors, the gate, a few steps up.
export const chamber = ({ id, title, skill, demo, intro, explain, doors = [0, 1, 1, 2], way, dark, numerals }) => ({
  id, title, skill, explain, dark, numerals,
  script: [
    ['memory'],
    ['pretest', { skill }],
    ['show', { problem: demo, intro, unless: 'knows' }],
    ['guide', { skill, unless: 'knows' }],
    ['doors', { tasks: doors.map(d => Array.isArray(d) ? d : [skill, d]), way }],
    ['gate'],
    ['climb'],
  ],
});

// A trial teaches nothing new: mixed doors only, and then the stairs to the next floor. `done` heads its end card.
export const trial = ({ id, title, explain, done, tasks, way }) => ({ id, title, explain, done, script: [['memory'], ['doors', { tasks, way }], ['gate'], ['ascend']] });
