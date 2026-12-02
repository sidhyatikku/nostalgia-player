var g_isOpen = false;          
var visPane = 0;
var currentPane = 0;
var eqPane = 3;


function moveDrawer() {
	if (g_isOpen) {
		drawer.moveTo(467,19,500);
		hiddenvideo.visible = true;
		g_isOpen = false;
	} else {
		drawer.moveTo(730,19,500);
		hiddenvideo.visible = true;
		g_isOpen = true;
	}
}

function OpenMedia() {

	newFile = theme.openDialog('FILE_OPEN', 'FILES_ALLMEDIA');
	if (newFile) {
		player.URL = newFile;
		player.controls.play();
	}
}

function OnLoad() {

	hiddenvideo.visible = false;
	player.settings.autoStart = true;
	
	/* load the preset popups */
	for (i = 0; i < eq.presetCount; i++) {
		popupPreset.appendItem(eq.presetTitle(i));
	}
}

function OnOpenStateChange()
{    if(player.OpenState == osMediaOpen)
    {   UpdateMetadata();     }}

function OnPlayStateChange()
{    UpdateMetadata();   }


function updateMetadata(type){
	if("status"==type){
		if(player.openState!=13) return;

		var metaAuthor = player.currentMedia.getItemInfo("author");

		if (metaAuthor != "") {
			metaAuthor += " - ";
		}

		metadata.value = player.status;

		if (metadata.value != "") {
			metadata.value += " - ";
		}

		metadata.value += metaAuthor;
	}else if("playlist"==type){
		if(player.currentPlaylist.count==0) return;

		var metaAuthor = player.currentMedia.getItemInfo("author");

		if (metaAuthor != "") {
			metaAuthor += " - ";
		}

		if(player.openState!=13){
			metadata.value = metaAuthor;
		}
	}else{
		metadata.value = player.status;
		metadata.scrolling = (metadata.textWidth>metadata.width);
		return;
	}

	metadata.value += player.currentmedia.name;
	metadata.scrolling = (metadata.textWidth>metadata.width);

}

function OnLoad()
{
          
	{  OnOpenStateChange(); OnPlayStateChange();}
       updateMetadata();
sEq.visible = true;
visEffects.visible = true;           
            
    }
