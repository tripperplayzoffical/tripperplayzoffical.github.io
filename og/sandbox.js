// Sandbox: become any monster for free and rip other players. There is nothing to spawn: the other players are the fun.
export const HOME=[203.5,154.5];
export class Sandbox{constructor(kinds){this.kinds=kinds;this.sel=0;this.kind=-1}
 names(){return this.kinds.map(k=>k.name)}
 leave(){this.kind=-1}}
