/*
	http://www.theskinsfactory.com
	info@theskinsfactory.com
*/

function mainStartUp(){
//	volume.value = player.settings.volume;
	loadMainPrefs();
	checkPlayerState();
}

function checkPlayerState(){

	if (player){
		switch (player.playState){

			case 3: 	//playing
				if(player.currentMedia.ImageSourceWidth>0){
					theme.openView('videoView');
					if("true"==theme.loadPreference("visViewer")){
					    theme.savePreference("visViewer", "false");
						theme.closeView( "visView" );
					}
					break
				}
				
				break;

			}
			
		}

	if (!player.controls.isAvailable("Stop")) {
		
	}
	updateMetadata();
}

// metadata

function updateMetadata(){

	if(player.openState!=13) return;

	metadata.value = player.status;

	authorppl = player.currentmedia.getiteminfo("#author");

	if (authorppl == "") {
		authorppl = player.currentmedia.getiteminfo("author");
	}

	if (authorppl != "") {
		authorppl += " - ";
	}

	if (metadata.value != "") {
		metadata.value += " - ";
	}

	metadata.value += authorppl;
	metadata.value += player.currentmedia.name;
	metadata.scrolling = (metadata.textWidth>metadata.width);
	
	metadataCopy.value = metadata.value;
	metadataCopy.scrolling = (metadataCopy.textWidth>metadataCopy.width);
	
}

// button and hotkey definitions

// open file
function openFile(){
	var media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if (media) {
		player.URL = media;
		player.controls.play();
	}
}

function viewHotKeys(){
	switch(event.keycode){
		case 122:
		case 90:
			player.controls.previous();
			break;
		case 120:
		case 88:
			player.controls.play();
			break;
		case 99:
		case 67:
			player.controls.pause();
			break;
		case 118:
		case 86:
			player.controls.stop();
			break;
		case 98:
		case 66:
			player.controls.next();
			break;
		case 108:
		case 76:
			openFile();
			break;
	}
}

function viewResizer(event){
	switch(event.keycode){
		case 37:
			view.width-=20;
			break;
		case 38:
			view.height-=20
			break;
		case 39:
			view.width+=20;
			break;
		case 40:
			view.height+=20;
			break;
		}
}

function updateToolTip(id,button,tip){
	if("true"==theme.loadPreference( id )){
		eval( button +".upToolTip = 'Hide " + tip + "'" );
	}else{
		eval( button +".upToolTip = 'Show " + tip + "'" );
	}
}

function updateVolToolTip(){
	volume.toolTip = "";
	volume.toolTip += player.settings.volume;
}

function updateShuffRep(){
	if(player.settings.getMode('shuffle')){
		shuffleButton.down = true;
	}else{
		shuffleButton.down = false;
	}

	if(player.settings.getMode('loop')){
		repeatButton.down = true;
	}else{
		repeatButton.down = false;
	}
}

//

function volKey(event){
	switch(event.keycode){
		case 37:
		case 38:
			if(player.settings.volume < 95){
				player.settings.volume+=5;
			}else{
				player.settings.volume = 100;
			}
			break;
		case 39:
		case 40:
			if(player.settings.volume > 5){
				player.settings.volume-=5;
			}else{
				player.settings.volume = 0;
			}
			break;		
		}
		mute.down = false;
		player.settings.mute = false;
	}

// view toggle 

function toggleView(name,id){
	if("true"==theme.loadPreference(id)){
	    theme.savePreference(id, "false");
		theme.closeView( name );
	}else{
		theme.openView( name );
	}
}

function closeView(id){
	theme.savePreference(id, "false");
	if( id=="vidViewer" && player.currentMedia.ImageSourceWidth>0 ){
		player.controls.stop();
	}
	view.close();
}

function autoSizeView(width,height){
    var viewSize = theme.loadPreference( width );

    if( "--" != viewSize )
    {
        view.width = viewSize;
    }else{
		view.width = view.minWidth;
	}

    viewSize = theme.loadpreference( height );

    if( "--" != viewSize )
    {
        view.height = viewSize;
    }else{
		view.height = view.minHeight;
	}
}

function saveViewSize(width,height){
	theme.savepreference( width , view.width );
    theme.savepreference( height , view.height );
}

// preferences

function loadMainPrefs(){

    if ("true"==theme.loadPreference("plViewer")){
        theme.openView( 'plView' );
	}

	if ("true"==theme.loadPreference("visViewer")){
        theme.openView( 'visView' );
	}

	if ("true"==theme.loadPreference("infoViewer")){
        theme.openView( 'infoView' );
	}

	if ("true"==theme.loadPreference("eqViewer")){
        theme.openView( 'eqView' );
	}
}

function saveMainPrefs() {

}

function mainShutDown(){
	saveMainPrefs();
}

// playlist
function loadPlPrefs(){
	theme.savePreference( 'plViewer', "true" );

	autoSizeView('plWidth','plHeight');

    plFrame.setColumnResizeMode( 0, "stretches" );
    plFrame.setColumnResizeMode( 1, "autosizedata" );
    plFrame.setColumnResizeMode( 2, "autosizedata" );
    plFrame.setColumnResizeMode( 3, "autosizedata" );

}

function savePlPrefs(){
	saveViewSize('plWidth','plHeight');
}

// equalizer
function loadEQPrefs(){
	theme.savePreference( 'eqViewer', "true" );
}

// visualizations
function loadVisPrefs(){
	theme.savePreference( 'visViewer', "true" );
	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

	checkVisualsPlayerState()
}

function saveVisPrefs(){
	mediacenter.effectType = visEffects.currentEffectType;
	mediacenter.effectPreset = visEffects.currentPreset;
	saveViewSize('visWidth','visHeight');
}

function checkVisualsPlayerState(){

	if (player){
		switch (player.playState){
			case 0:		//undefined
				
				break;
			case 1:		//stopped

				break;
			case 2:		//paused

				break;
			case 3: 	//playing
				//visMask.visible = true;
				break;
			case 6:		//buffering
				
				break;
			case 7:		//waiting
				
				break;
			case 8:		//media ended
				
				break;
			case 9:		//Transitioning
				
				break;
			case 10:	//Ready
				
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		//visMask.visible = false;
	}
}

function displayVisText(){
	visEffectsText.visible = true;
	visEffectsText.value = visEffects.currentEffectTitle + ": " + visEffects.currentPresetTitle;
	visView.timerInterval = 6000
}

function hideVisText(){
	visEffectsText.visible = false;
	visView.timerInterval = 0
}

// video

function loadVidPrefs(){
	var _drawerStatus = theme.loadPreference('drawerStatus');

	if (_drawerStatus != '--') {
		drawerStatus = (_drawerStatus.toLowerCase() == 'true') ? false : true;
	} else {
		drawerStatus = true;
	}

	checkSnapStatus();
	checkVideoPlayerState();
	updateZoomToolTip();
	toggleVidDrawer();
}

function saveVidPrefs(){
	theme.savePreference('drawerStatus',drawerStatus);
}

function loadVidSize(){
    var vidSizer = theme.loadPreference( "videoWidth" );

    if( "--" != vidSizer )
    {
        view.width = vidSizer;
    }
    vidSizer = theme.loadpreference( "videoHeight" );

    if( "--" != vidSizer )
    {
        view.height = vidSizer;
    }
}

function saveVidSize(){
    theme.savepreference( "videoWidth", view.width );
    theme.savepreference( "videoHeight", view.height );
	theme.savePreference("vidSnapper" , "false");
	vidZoom.upToolTip = "Click To Set Video Size";
	mediacenter.videoZoom = 50;
}

function videoZoom(){
	if("false"==theme.loadPreference("vidSnapper")){
		mediacenter.videoZoom = 50;
	}
	if(mediacenter.videoZoom < 76){
		mediacenter.videoZoom = 100;
	}else if(mediacenter.videoZoom <101){
		mediacenter.videoZoom = 150;
	}else if(mediacenter.videoZoom < 156){
		mediacenter.videoZoom = 200;
	}else{
		mediacenter.videoZoom = 75;
	}
	SnapToVideo();
	updateZoomToolTip();
}

function updateZoomToolTip(){

	vidZoom.upToolTip = "Video Size - [current: " + mediacenter.videoZoom + "%] - [next: ";

	if(mediacenter.videoZoom < 76){
		nextZoom = 100;
	}else if(mediacenter.videoZoom <101){
		nextZoom = 150;
	}else if(mediacenter.videoZoom < 156){
		nextZoom = 200;
	}else{
		nextZoom = 75;
	}

	vidZoom.upToolTip += nextZoom + "%]";
	
	if("false"==theme.loadPreference("vidSnapper")){
		vidZoom.upToolTip = "Click To Set Video Size";
	}
}

function SnapToVideo(){

	theme.savePreference("vidSnapper" , "true");

	var zoom = mediacenter.videoZoom;
	var viewWidth = (player.currentMedia.imageSourceWidth * (zoom/100.00));
	var viewHeight = (player.currentMedia.imageSourceHeight * (zoom/100.00));

	view.width = viewWidth + 67;
	view.height = viewHeight + 234;
}

function checkSnapStatus(){
	if("false"==theme.loadPreference("vidSnapper")){
		loadVidSize();
	}else{
		SnapToVideo();
	}
}

function checkVideoPlayerState(){
	if (player){
		switch (player.playState){
			case 0:		//undefined
				
				break;
			case 1:		//stopped

				break;
			case 2:		//paused

				break;
			case 3: 	//playing
				videoBox.visible = true;
				checkSnapStatus();
				if(!player.currentMedia.ImageSourceWidth>0){
					view.close();
					break;
				}
				break;
			case 6:		//buffering
				
				break;
			case 7:		//waiting
				
				break;
			case 8:		//media ended
				
				break;
			case 9:		//Transitioning
				
				break;
			case 10:	//Ready
				
				break;
			}
			vidZoom.visible = true;
		}

	if (!player.controls.isAvailable("Stop")) {
		videoBox.visible = false;
		vidZoom.visible = false;
	}
	updateVideoMetadata();
}

var drawerStatus = false;

function toggleVidDrawer(){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-133,500);
		vidDrawerButton.down = true;
		vidDrawerFrame.visible = true;
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(175,view.height-266,500);
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}


function updateVideoMetadata(){

	if(player.openState!=13) return;

	vidMetadata.value = player.status;

	vidauthorppl = player.currentmedia.getiteminfo("#author");

	if (vidauthorppl == "") {
		vidauthorppl = player.currentmedia.getiteminfo("author");
	}

	if (vidauthorppl != "") {
		vidauthorppl += " - ";
	}

	if (vidMetadata.value != "") {
		vidMetadata.value += " - ";
	}

	vidMetadata.value += vidauthorppl;
	vidMetadata.value += player.currentmedia.name;
	vidMetadata.scrolling = (vidMetadata.textWidth>vidMetadata.width);
	
	//vidMetadata.value = vidMetadata.value.toUpperCase();
}

// info / content

function loadInfoPrefs(){
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;
}
