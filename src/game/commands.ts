// The steps a chamber script can ask for. Each one is a short scene: it moves the torch, lets Thot speak and hands
// problems to the task modes. Importing this file registers them all; add a step by writing its module under
// commands/, naming its arguments in `CommandArgs` and importing it here.
import './commands/memory.ts';
import './commands/pretest.ts';
import './commands/show.ts';
import './commands/guide.ts';
import './commands/doors.ts';
import './commands/gate.ts';
import './commands/stairs.ts';
