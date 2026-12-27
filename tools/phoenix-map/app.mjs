import {records} from './catalog.mjs?v=az-local-1';
import {ExplorerState} from './model.mjs?v=explorer-1';
import {createSceneController} from './scene-controller.mjs?v=az-local-1';
import {createExplorer} from './explorer-controller.mjs?v=gallery-1';
import {measure} from './view-utils.mjs?v=locations-1';

const state=new ExplorerState(records);
const scene=createSceneController(state,{
  onPick:id=>explorer.select(id),
  onFailure:()=>explorer.open(),
  onModeChange:()=>explorer.open()
});
const explorer=createExplorer(state,scene);
measure('directory_ready');
void scene.start();
