
/*
	skin preview
*/

function onLoadSkinPreview()
{
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";
	
	var ver = parseInt(player.versionInfo);

	switch(ver){
	    case 7:
	    case 8:
	    case 9:
	    case 10:
	        theme.currentViewID = "upgradeView";
	        break;
	    case 11:
	        theme.currentViewID = "controlView";
	        break;
	    default:
	        theme.currentViewID = "controlView";
	        break;
		}
		
	// default to main view.... 
	//theme.currentViewID = "controlView";
}
