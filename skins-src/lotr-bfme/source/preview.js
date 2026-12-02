
/*
	skin preview
*/

function onLoadSkinPreview()
{
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";
	// default to main view.... not this time.. gotta check for compat first... 
	//theme.currentViewID = "controlView";
	checkPlayerVersion();
}

function loadUpgradePrefs(){

	var ver = parseInt(player.versionInfo);
	mpVersion.value = "Windows Media Player ";
	mpVersion.value += ver;
}

function checkPlayerVersion(){
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";

	var ver = parseInt(player.versionInfo);

	switch(ver){
	    case 7:
	        theme.currentViewID = "upgradeView";
	        break;
	    case 8:
	        theme.currentViewID = "upgradeView";
	        break;
	    case 9:
	        theme.currentViewID = "upgradeView";
	        break;
		case 10:
			theme.currentViewID = "controlView";
			break;
	    default:
	        theme.currentViewID = "controlView";
	        break;
		}
}

