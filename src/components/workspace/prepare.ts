// Only the mounted home banner participates. Other routes switch immediately.
type Prepare = (light:boolean, intent:boolean)=>Promise<boolean> | undefined;
let prepare:Prepare | undefined;

export function registerWorkspace(handler:Prepare) {
  prepare=handler;
  return ()=>{if(prepare===handler) prepare=undefined;};
}

export function prepareWorkspace(light:boolean,intent=false) {
  return prepare?.(light,intent);
}
