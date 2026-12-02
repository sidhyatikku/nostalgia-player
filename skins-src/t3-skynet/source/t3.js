/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com

	T3
*/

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
	        theme.currentViewID = "mainView";
	        break;
	    default:
	        theme.currentViewID = "mainView";
	        break;
		}
}

// sound fx

function loadSoundPrefValue(){
	var val = theme.loadPreference('soundFX');
	if(val=='--'){
		theme.savePreference("soundFX", "true");
	}
}

function checkSoundPref(type){
	if("true"==theme.loadPreference("soundFX")){
		theme.playSound( type );
	}
}

function toggleModes(id){
	theme.currentViewID = id;
	theme.closeView('videoView');
}

function introTimer(){
	shutterSub.backgroundImage = "shutter_open.gif";
	checkSoundPref('open.wav');
	view.timerInterval = 0;
}

var shutterStatus = false;

function toggleShutter(){
	if(!shutterStatus){
		shutterSub.backgroundImage = "shutter_close.gif";
		mainSet1.tabStop = mainSet2.tabStop = mainSet3.tabStop = seekIncButton.tabStop = seekDecButton.tabStop = mute.tabStop = volIncButton.tabStop = volDecButton.tabStop = false;
		stopButton.tabStop = playButton.tabStop = pauseButton.tabStop = prevButton.tabStop = nextButton.tabStop = false;
		shutterButton.down = true;
		shutterStatic.visible = true;
		checkSoundPref('close.wav');
		shutterStatus = !shutterStatus;
	}else{
		shutterSub.backgroundImage = "shutter_open.gif";
		mainSet1.tabStop = mainSet2.tabStop = mainSet3.tabStop = seekIncButton.tabStop = seekDecButton.tabStop = mute.tabStop = volIncButton.tabStop = volDecButton.tabStop = true;
		stopButton.tabStop = playButton.tabStop = pauseButton.tabStop = prevButton.tabStop = nextButton.tabStop = true;
		shutterButton.down = false;
		shutterStatic.visible = false;
		checkSoundPref('open.wav');
		shutterStatus = !shutterStatus;
	}
}

function videoCheck(){
	if(player.OpenState==13&&(player.currentMedia.ImageSourceWidth>0)){
		theme.savePreference("vidViewer", "false");
	}else{
		var vidPref = theme.loadPreference("vidViewer");
		if(vidPref=='--'||vidPref=="true"){
			theme.savePreference("vidViewer", "false");
		}
	}
}

function mainStartUp(){
	volume.value = player.settings.volume;
	loadSoundPrefValue();
	loadMainPrefs();
	theme.savePreference("vidViewer", "false");
	checkPlayerState();
	updateMetadata('status');
	DrawTimeNormalView( 0 );
}

function checkPlayerState(){

	if (player){
		switch (player.playState){

			case 3: 	//playing
				if("true"==theme.loadPreference("vidCheck")){
					theme.openView('videoView');
				}
				mainPlaybackAnim.backgroundImage = "m_playback.gif";
				if(("false"==theme.loadPreference("vidViewer"))&&player.currentMedia.ImageSourceWidth>0){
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
		mainPlaybackAnim.backgroundImage = "m_idle.gif";
	}

}

function checkPlayerStateMini(){

	if (player){
		switch (player.playState){

			case 3: 	//playing
				if("true"==theme.loadPreference("vidCheck")){
					theme.openView('videoView');
				}
				if(("false"==theme.loadPreference("vidViewer"))&&player.currentMedia.ImageSourceWidth>0){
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
}

// metadata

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

function updateMetadata2(type){
	if("status"==type){
		if(player.openState!=13) return;

		var metaAuthor = player.currentMedia.getItemInfo("author");

		if (metaAuthor != "") {
			metaAuthor += " - ";
		}

		metadata2.value = player.status;

		if (metadata2.value != "") {
			metadata2.value += " - ";
		}

		metadata2.value += metaAuthor;
	}else if("playlist"==type){
		if(player.currentPlaylist.count==0) return;

		var metaAuthor = player.currentMedia.getItemInfo("author");

		if (metaAuthor != "") {
			metaAuthor += " - ";
		}

		if(player.openState!=13){
			metadata2.value = metaAuthor;
		}
	}else{
		metadata2.value = player.status;
		metadata2.scrolling = (metadata2.textWidth>metadata2.width);
		return;
	}

	metadata2.value += player.currentmedia.name;
	metadata2.scrolling = (metadata2.textWidth>metadata2.width);

}

// special

function volInc(){
	if(player.settings.volume < 95){
		player.settings.volume+=5;
	}else{
		player.settings.volume = 100;
	}
	player.settings.mute = false;
}

function volDec(){
	if(player.settings.volume > 5){
		player.settings.volume-=5;
	}else{
		player.settings.volume = 0;
	}
	player.settings.mute = false;
}

function seekInc(){
	if(player.controls.currentPosition < 900){
		player.controls.currentPosition+=10;
	}else{
		player.controls.currentPosition = 1000;
	}
}

function seekDec(){
	if(player.controls.currentPosition > 10){
		player.controls.currentPosition-=10;
	}else{
		player.controls.currentPosition = 0;
	}
}

var g_fShowTimeElapsed = true;

function DrawTimeNormalView( seconds )
{
	if(player.currentPlaylist.count==0) return;

	if( !g_fShowTimeElapsed )
    {
        seconds = player.currentMedia.duration - seconds;
    }

	frame = 14
    seconds = seconds - seconds % 1;

    time4.left = -( seconds % 10 ) * frame;

    seconds = seconds - ( seconds % 10);
    time3.left = -( ( seconds % 60 ) / 10 ) * frame;

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;
    time2.left = -( seconds % 10 ) * frame;

    seconds = seconds - ( seconds % 10 );
    time1.left = -( seconds / 10 ) * frame;

}

function SetTimeShowState()
{
    g_fShowTimeElapsed = !g_fShowTimeElapsed;

    if( g_fShowTimeElapsed )
    {
        timeSign.left = -140;
    }
    else
    {
        timeSign.left = -154;
    }

	seconds = seek.value;

	DrawTimeNormalView( seconds );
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
		eval( button +".upToolTip = locHide" + tip + ".toolTip" );
	}else{
		eval( button +".upToolTip = locShow" + tip + ".toolTip" );
	}
}

function updateSeekToolTip(){
	if(player.openState!=13) return;

	var seekHours = Math.floor((seek.value / 3600));
	if (seekHours < 10) seekHours = "0" + seekHours;

	var seekMinutes = Math.floor((seek.value - (seekHours*3600))/60);
	if (seekMinutes < 10) seekMinutes = "0" + seekMinutes;

	var seekSeconds = Math.floor((seek.value - (seekMinutes*60) - (seekHours*3600)));
	if (seekSeconds < 10) seekSeconds = "0" + seekSeconds;

	var seekString;

	if (seekHours==00) {
		seekString = "";
	}else{
		seekString = seekHours + ":";
	}

	seekString += seekMinutes + ":" + seekSeconds;

	seek.toolTip = seekString;
	seek.toolTip += " / ";
	seek.toolTip += player.currentMedia.DurationString;

}

function updateVolToolTip(id){
	vol = "";
	vol += player.settings.volume;
	eval(id + ".toolTip = vol" );
}

function updateEqToolTip(level){
	i = eval( "eq.gainLevel" + level );
	val = parseInt(i);
	eval( "eq"+ level + ".tooltip = " + val );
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
		case 39:
		case 38:
			if(player.settings.volume < 95){
				player.settings.volume+=5;
			}else{
				player.settings.volume = 100;
			}
			break;
		case 37:
		case 40:
			if(player.settings.volume > 5){
				player.settings.volume-=5;
			}else{
				player.settings.volume = 0;
			}
			break;
		}
		//mute.down = false;
		player.settings.mute = false;
	}

function seekKey(event){
	switch(event.keycode){
		case 37:
		case 40:
			if(player.controls.currentPosition > 10){
				player.controls.currentPosition-=10;
			}else{
				player.controls.currentPosition = 0;
			}
			break;
		case 39:
		case 38:
			if(player.controls.currentPosition < 900){
				player.controls.currentPosition+=10;
			}else{
				player.controls.currentPosition = 1000;
			}
			break;
		}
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
	if( id=="vidViewer" ){
		player.controls.stop();
		theme.savePreference("vidCheck", "false");
		theme.savePreference("vidViewer", "false");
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

	if ("true"==theme.loadPreference("eqViewer")){
		theme.openView( 'eqView' );
	}

	if ("true"==theme.loadPreference("visViewer")){
		theme.openView( 'visView' );
	}

	if ("true"==theme.loadPreference("infoViewer")){
		theme.openView( 'infoView' );
	}
}

function saveMainPrefs() {

}

function mainShutDown(){
	saveMainPrefs();
}

// eq settings
function loadEQPrefs(){
	theme.savePreference( 'eqViewer', "true" );
//	view.width = view.minWidth;
//	view.height = view.minHeight;
}

function updateBalToolTip(){
	balance.toolTip = "";
	balance.toolTip += player.settings.balance;
}

function toggleSkinFx(){
	if("true"==theme.loadPreference("soundFX")){
		theme.savePreference("soundFX", "false");
	}else{
		theme.savePreference("soundFX", "true");
	}
}

function toggleSpeaker(){
	if(eq.speakerSize==2){
		eq.speakerSize = -1;
	}
	eq.speakerSize++
}

// upgrade view

function loadUpgradePrefs(){
	view.width = 414
	view.height = view.minHeight;

	checkUpgradeSize();

	var ver = parseInt(player.versionInfo);
	mpVersion.value = "Windows Media Player ";
	mpVersion.value += ver;
}

function checkUpgradeSize(){
	
	upTopStretch.width = (view.width / 2) + 10;
	upBotStretch.width = (view.width /2);
}

// playlist
function loadPlPrefs(){
	theme.savePreference( 'plViewer', "true" );

	autoSizeView('plWidth','plHeight');

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

	checkPlViewSize();
}

function addToPlaylist(){
	var media = theme.openDialog( "FILE_OPEN" , "FILES_ALLMEDIA" );
	if(media){
		newMedia = player.mediaCollection.add( media );
		playlist1.playlist.appendItem( newMedia );
	}
}

function delFromPlaylist(){
	playlist1.deleteSelected()
}

function savePlPrefs(){
	saveViewSize('plWidth','plHeight');
}

function checkPlViewSize(){
	plTopStretch.width = (view.width / 2) + 10;
	plBotStretch.width = (view.width /2);
}

// visualizations
function loadVisPrefs(){
	theme.savePreference( 'visViewer', "true" );
	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

	checkVisViewSize();
	checkVisualsPlayerState();
}

function saveVisPrefs(){
	mediacenter.effectType = visEffects.currentEffectType;
	mediacenter.effectPreset = visEffects.currentPreset;
	saveViewSize('visWidth','visHeight');
}

function checkVisualsPlayerState(){

	if (player){
		switch (player.playState){
			case 3: 	//playing
				//visMask.visible = true;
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

function checkVisViewSize(){
	visTopStretch.width = (view.width / 2) + 10;
	visBotStretch.width = (view.width /2);
}

// video settings

function loadVidPrefs(){
	theme.savePreference( 'vidViewer', "true" );
	theme.savePreference("vidCheck", "true");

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
	vidZoom.upToolTip = vidSetTip.toolTip;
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

	vidZoom.upToolTip = vidZoomIn.toolTip + mediacenter.videoZoom + vidZoomMid.toolTip;

	if(mediacenter.videoZoom < 76){
		nextZoom = 100;
	}else if(mediacenter.videoZoom <101){
		nextZoom = 150;
	}else if(mediacenter.videoZoom < 156){
		nextZoom = 200;
	}else{
		nextZoom = 75;
	}

	vidZoom.upToolTip += nextZoom + vidZoomOut.toolTip;
	
	if("false"==theme.loadPreference("vidSnapper")){
		vidZoom.upToolTip = vidSetTip.toolTip;
	}
}

function SnapToVideo(){

	theme.savePreference("vidSnapper" , "true");

	var zoom = mediacenter.videoZoom;
	var viewWidth = (player.currentMedia.imageSourceWidth * (zoom/100.00));
	var viewHeight = (player.currentMedia.imageSourceHeight * (zoom/100.00));

	view.width = viewWidth + 47;
	view.height = viewHeight + 184;
}

function checkSnapStatus(){
	if(player.openState!=13) return;
	if("false"==theme.loadPreference("vidSnapper")){
		loadVidSize();
	}else{
		SnapToVideo();
	}
}

function checkVideoPlayerState(){
	if (player){
		switch (player.playState){
			
			case 3: 	//playing
				if(!player.currentMedia.ImageSourceWidth>0){
					theme.savePreference('vidViewer', "false");
					theme.savePreference("vidCheck", "false");
					view.close();
					break;
				}
				vidBack.visible = false;
				videoFrame.visible = true;
				if(!player.fullScreen){
					checkSnapStatus();
				}
				break;
			}
			vidResize.enabled = true;
			vidZoom.enabled = true;
		}

	if (!player.controls.isAvailable("Stop")) {
		videoFrame.visible = false;
		vidResize.enabled = false;
		vidZoom.enabled = false;
		vidBack.visible = true;
		view.width = 437;
		view.height = 363;
	}
}

function toggleVidDrawer(){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-120,500);
		vidDrawerFrame.visible = true;
		vidDrawerButton.down = true;
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-240,500);
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}

function checkVidViewSize(){
	vidTopStretch.width = (view.width / 2) + 10;
	vidBotStretch.width = (view.width /2);
}

// info / content

function loadInfoPrefs(){
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;

	checkInfoViewSize();
}

function checkInfoViewSize(){
	infoTopStretch.width = (view.width / 2) + 10;
	infoBotStretch.width = (view.width /2);
}

// nav menu

var infoGo = 0;

function showInfo(menu,nav,infoGo){
	infoMenuBack.visible = menu;
	infoNavSub.visible = nav;
	menuBack.visible = !menu;
	switch(infoGo){
		case 0:
			infoSub.backgroundImage = "";
			menuBack.visible = true;
			infoTrailer1.visible = false;
			infoLink.visible = infoLink2.visible = false;
			break;
		case 1:
			infoMode = 1;	// info
			navGo = 1;
			navLimit = 6;
			infoNavNext();
			break;
		case 2:
			infoMode = 2;	// images
			navGo = 1;
			navLimit = 7;
			infoNavNext();
			break;
		case 3:				// trailer
			infoMode = 3;
			navGo = 1;
			navLimit = 1;
			infoTrailer1.visible = true;
			infoNavNext();
			break;
		case 4:				// links
			infoMode = 4;
			navGo = 1;
			navLimit = 2;
			infoLink.visible = true;
			infoNavNext();
			break;

	}
}

navGo = 1;

function infoNavNext(){
	infoSub.backgroundImage = "c_sub_" + infoMode + "_" + navGo + ".jpg";
	navCheck();
}

function infoNavPrev(){
	infoSub.backgroundImage = "c_sub_" + infoMode + "_" + navGo + ".jpg";
	navCheck();
}

function navCheck(){
	if(navGo==1){
		navPrev.enabled = false;
		navNext.enabled = true;
	}else if(navGo==navLimit && infoMode==infoMode){	// enable / disable sections
		navNext.enabled = false;
		navPrev.enabled = true;
	}else{
		navNext.enabled = true;
		navPrev.enabled = true;
	}

	if(infoMode==4&&navGo==1){
		infoLink.visible = true;
		infoLink2.visible = false;
	}else if(infoMode==4&&navGo==2){
		infoLink.visible = false;
		infoLink2.visible = true;
	}

}