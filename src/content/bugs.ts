export interface Bug { id: string; title: string; sev: 'S1 Blocker' | 'S2 Major' | 'S3 Minor' | 'S4 Trivial'; steps: string[]; expected: string; actual: string; fix: string }

export const bugs: Bug[] = [
  { id: 'score', title: 'Score shows a huge negative number', sev: 'S2 Major', steps: ['Start level 1', 'Look at the score, top left'], expected: 'Score starts at 0.', actual: 'Score reads -2147483648.', fix: 'Integer overflow. Subtracting from int.MinValue, or a missing reset on load.' },
  { id: 'texture', title: 'Crate renders in pink and black checks', sev: 'S2 Major', steps: ['Start level 1', 'Walk to the second crate'], expected: 'Wooden crate, like the first one.', actual: 'Missing-texture checkerboard.', fix: 'Material lost its texture reference, or the asset was left out of the build.' },
  { id: 'tpose', title: 'Player stands in a T-pose', sev: 'S2 Major', steps: ['Start level 1', 'Touch nothing'], expected: 'Idle animation plays.', actual: 'Arms straight out, no animation.', fix: 'Animator Controller not assigned, or the default state is empty.' },
  { id: 'wall', title: 'Enemy walks into a wall forever', sev: 'S3 Minor', steps: ['Start level 1', 'Watch the green enemy for 5 seconds'], expected: 'It turns around at the wall.', actual: 'It jitters in place inside the wall.', fix: 'Edge check ray starts inside the collider, so it never hits.' },
  { id: 'typo', title: 'Banner says "PRES START"', sev: 'S4 Trivial', steps: ['Open level 1', 'Read the banner'], expected: '"PRESS START"', actual: '"PRES START"', fix: 'Fix the string, and check the other languages too.' },
  { id: 'float', title: 'Tree floats above the ground', sev: 'S3 Minor', steps: ['Start level 1', 'Look at the tree on the right'], expected: 'Trunk touches the ground.', actual: 'A gap of about one tile.', fix: 'Pivot at the centre instead of the base.' },
  { id: 'cloud', title: 'Cloud covers the timer', sev: 'S3 Minor', steps: ['Start level 1', 'Wait for the cloud to pass the top right'], expected: 'HUD always draws on top.', actual: 'The cloud draws over the timer.', fix: 'Wrong sorting layer.' },
];
