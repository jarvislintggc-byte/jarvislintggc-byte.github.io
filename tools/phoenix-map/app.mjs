import {records,companies} from './catalog.mjs?v=supply-1';
import {ExplorerState} from './model.mjs?v=sort-1';
import {createSceneController} from './scene-controller.mjs?v=flight-3';
import {createExplorer} from './explorer-controller.mjs?v=mobile-1';
import {measure} from './view-utils.mjs?v=sort-1';

const state=new ExplorerState(records,companies);
const scene=createSceneController(state,{
  onPick:id=>explorer.select(id),
  onFailure:()=>explorer.open(),
  onModeChange:()=>{explorer.open();explorer.syncLayout();}
});
const explorer=createExplorer(state,scene);
measure('directory_ready');
void scene.start();
