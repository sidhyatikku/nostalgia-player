/*
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	XBOX Music Mixer
*/

var shutterStatus = true;

function toggleShutter()
{
	if(!shutterStatus)
	{
		if("true"==theme.loadPreference("eColor"))
		{
			shutterSub.backgroundImage = "shutter_close_2.gif";
		}
		else
		{
			shutterSub.backgroundImage = "shutter_close_1.gif";
		}
		mReturn.enabled = mMin.enabled = mClose.enabled = seek.enabled = false;
		shutterStatic.visible = true;
		shutterStatus = !shutterStatus;
		view.timerInterval = 0;
	}
	else
	{
		if("true"==theme.loadPreference("eColor"))
		{
			shutterSub.backgroundImage = "shutter_open_2.gif";
		}
		else 
		{
			shutterSub.backgroundImage = "shutter_open_1.gif";
		}
		mReturn.enabled = mMin.enabled = mClose.enabled = seek.enabled = true;
		shutterStatic.visible = false;
		shutterStatus = !shutterStatus;
		view.timerInterval = 0;
	}
}


function onLoadPreview(){
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";
	theme.currentViewID = "controlView";
}

function onLoadSkin()
{
	theme.savePreference("exitView", "false");

    if ("true"==theme.loadPreference("plViewer"))
	{
		theme.openView( 'plView' );
	}

	if ("true"==theme.loadPreference("eqViewer"))
	{
		theme.openView( 'eqView' );
	}

	if ("true"==theme.loadPreference("visViewer"))
	{
		theme.openView( 'visView' );
	}

	if ("true"==theme.loadPreference("infoViewer"))
	{
		theme.openView( 'infoView' );
	}

	if ("true"==theme.loadPreference("metaViewer"))
	{
		theme.openView( 'metaView' );
	}

	theme.openView('mainView');
	theme.openView( 'eqView' );

	checkControlPlayerState();
}

function checkViewStatus()
{
	if("true"==theme.loadPreference("remoteCallPl"))
	{
		toggleView('plView','plViewer')
		theme.savePreference("remoteCallPl", "false");
	}
	if("true"==theme.loadPreference("remoteCallEq"))
	{
		toggleView('eqView','eqViewer')
		theme.savePreference("remoteCallEq", "false");
	}
	if("true"==theme.loadPreference("remoteCallVis"))
	{
		toggleView('visView','visViewer')
		theme.savePreference("remoteCallVis", "false");
	}
	if("true"==theme.loadPreference("remoteCallInfo"))
	{
		toggleView('infoView','infoViewer')
		theme.savePreference("remoteCallInfo", "false");
	}
	if("true"==theme.loadPreference("remoteCallMeta"))
	{
		toggleView('metaView','metaViewer')
		theme.savePreference("remoteCallMeta", "false");
	}

	if("true"==theme.loadPreference("minimizeView"))
	{
		view.minimize();
		theme.savePreference("minimizeView", "false");
	}
	if("true"==theme.loadPreference("exitView"))
	{
		
		view.close();
	}
}

function onCloseSkin()
{
	theme.savePreference("exitView", "false");
}

function checkControlPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
			case 3: 	//playing

				if(("false"==theme.loadPreference("vidViewer"))&&player.currentMedia.ImageSourceWidth>0){
					theme.openView('videoView');
					/*if("true"==theme.loadPreference("visViewer")){
					    theme.savePreference("visViewer", "false");
						theme.closeView( "visView" );
					
					break}*/
				}
				break;
			}
		}
}

function mainStartUp(){
//	volume.value = player.settings.volume;
	loadMainPrefs();
	theme.savePreference("vidViewer", "false");
	checkPlayerState();
	updateMetadata('status');
}

function checkPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
			case 3: 	//playing
/*
				if(("false"==theme.loadPreference("vidViewer"))&&player.currentMedia.ImageSourceWidth>0){
					theme.openView('videoView');
					if("true"==theme.loadPreference("visViewer")){
					    theme.savePreference("visViewer", "false");
						theme.closeView( "visView" );
					}
					break
				}
*/
				break;
			}
		}


	if (!player.controls.isAvailable("Stop")) {
		time.value = "00:00";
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


// button and hotkey definitions

// open file
function openFile(media)
{
	if(media=='file')media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if(media)
	{
		player.URL = media;
		player.controls.play();
	}
}

function viewHotKeys()
{
	switch(event.keycode)
	{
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
			openFile('file');
			break;
	}
}

function viewResizer(event)
{
	switch(event.keycode)
	{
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

function updateToolTip(id,button,tip)
{
	if("true"==theme.loadPreference( id ))
	{
		eval( button +".upToolTip = locHide" + tip + ".toolTip" );
	}
	else
	{
		eval( button +".upToolTip = locShow" + tip + ".toolTip" );
	}
}

function updateSeekToolTip()
{
	if(player.openState!=13) return;

	var seekHours = Math.floor((seek.value / 3600));
	if (seekHours < 10) seekHours = "0" + seekHours;

	var seekMinutes = Math.floor((seek.value - (seekHours*3600))/60);
	if (seekMinutes < 10) seekMinutes = "0" + seekMinutes;

	var seekSeconds = Math.floor((seek.value - (seekMinutes*60) - (seekHours*3600)));
	if (seekSeconds < 10) seekSeconds = "0" + seekSeconds;

	var seekString;

	if (seekHours==00)
	{
		seekString = "";
	}
	else
	{
		seekString = seekHours + ":";
	}

	seekString += seekMinutes + ":" + seekSeconds;

	seek.toolTip = seekString;
	seek.toolTip += " / ";
	seek.toolTip += player.currentMedia.DurationString;

}

function updateVolToolTip(id)
{
	vol = "";
	vol += player.settings.volume;
	eval(id + ".toolTip = vol" );
}

function updateShuffRep()
{
	if(player.settings.getMode('shuffle'))
	{
		shuffleButton.down = true;
	}else{
		shuffleButton.down = false;
	}

	if(player.settings.getMode('loop'))
	{
		repeatButton.down = true;
	}else{
		repeatButton.down = false;
	}
}

//

function volKey(event)
{
	switch(event.keycode)
	{
		case 39:
		case 38:
			if(player.settings.volume < 95)
			{
				player.settings.volume+=5;
			}else{
				player.settings.volume = 100;
			}
			break;
		case 37:
		case 40:
			if(player.settings.volume > 5)
			{
				player.settings.volume-=5;
			}else{
				player.settings.volume = 0;
			}
			break;
	}
	player.settings.mute = false;
}

function seekKey(event)
{
	if(player.openState!=13) return;
	switch(event.keycode)
	{
		case 37:
		case 40:
			if(player.controls.currentPosition > 10)
			{
				player.controls.currentPosition-=10;
			}else{
				player.controls.currentPosition = 0;
			}
			break;
		case 39:
		case 38:
			if(player.controls.currentPosition < player.currentMedia.duration)
			{
				player.controls.currentPosition+=10;
			}else{
				player.controls.currentPosition = player.currentMedia.duration;
			}
			break;
	}
}

// view toggle 

function toggleView(name,id)
{
	if("true"==theme.loadPreference(id))
	{
	    theme.savePreference(id, "false");
		theme.closeView( name );
	}else{
		theme.openView( name );
	}
}

function closeView(id)
{
	theme.savePreference(id, "false");
	if( id=="vidViewer" )
	{
		player.controls.stop();
		//theme.savePreference("vidCheck", "false");
		theme.savePreference("vidViewer", "false");
	}
	view.close();
}

function autoSizeView(width,height)
{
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

function saveViewSize(width,height)
{
	theme.savepreference( width , view.width );
    theme.savepreference( height , view.height );
}



// preferences

function loadMainPrefs(){
	theme.savePreference("exitView", "false");

	if("true"==theme.loadPreference("eColor"))
	{
		time.foregroundColor = "#ffffff";
		metadata.foregroundColor = "#ffffff";
		mainCover.visible = true;
		setMainColor('2')
		//theme.savePreference("eColor", "true");
	}
}

function saveMainPrefs() {
	theme.savePreference("exitView", "true");
}

function mainShutDown(){
	saveMainPrefs();
}

// playlist
function loadPlPrefs()
{
	theme.savePreference( 'plViewer', "true" );

	autoSizeView('plWidth','plHeight');

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

	if("true"==theme.loadPreference("eColor"))
	{
		setPlColor('2');
		playlist1.foregroundcolor = "#ffffff";
		playlist1.itemPlayingBackgroundColor = "#ffffff"
		plColorCheck = true;
	}
}

function savePlPrefs(){
	saveViewSize('plWidth','plHeight');
}

// visualizations
function loadVisPrefs()
{
	theme.savePreference( 'visViewer', "true" );
	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

	checkVisualsPlayerState();

	if("true"==theme.loadPreference("eColor"))
	{
		setVisColor('2')
		visColorCheck = true;
	
	}
}

function saveVisPrefs()
{
	mediacenter.effectType = visEffects.currentEffectType;
	mediacenter.effectPreset = visEffects.currentPreset;
	saveViewSize('visWidth','visHeight');
}

function checkVisualsPlayerState()
{
	if (player){
		switch (player.playState){
			case 2:
			case 3: 	//playing
				//visMask.visible = true;
				//displayVisText()
				if(player.currentMedia.ImageSourceWidth>0){
					theme.savePreference('visViewer', "false");
					view.close();
				}
				break;

			}
		}

	if (!player.controls.isAvailable("Stop")) {
		//visMask.visible = false;
	}
}

function displayVisText(){
	visEffectsSub.visible = true;
	//visEffectsText.value = visEffects.currentEffectTitle + ": " + visEffects.currentPresetTitle;
	visView.timerInterval = 6000
}

function hideVisText(){
	visEffectsSub.visible = false;
	visView.timerInterval = 0
}

// eq settings
function loadEQPrefs(){
	theme.savePreference( 'eqViewer', "true" );

	if("true"==theme.loadPreference("eColor"))
	{
		setEqColor('2');
		setEqSliderColor('2');
		balanceText.foregroundColor = "#ffffff";
		SrsTruBass.foregroundColor = "#ffffff";
		SrsWowEffect.foregroundColor = "#ffffff";
		eqPresetText.foregroundColor = "#ffffff";
		SrsSpeaker.foregroundColor = "#ffffff";
		eqColorCheck = true;
	}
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

// video settings

function loadVidPrefs(){
	theme.savePreference( 'vidViewer', "true" );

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

	view.width = viewWidth + 23;
	view.height = viewHeight + 200;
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
					view.close();
					break;
				}
				vidBack.visible = false;
				videoFrame.visible = true;
				if(!player.fullScreen){
					checkSnapStatus();
				}
				break;
			case 8:
				return;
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
		view.width = 343;
		view.height = 365;
	}
}

function toggleVidDrawer(){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-116,500);
		vidDrawerFrame.visible = true;
		vidDrawerButton.down = true;
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-232,500);
		vidDrawerButton.down = false;
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}

//////////

var index = 1;

var mainColors = new Array();
	mainColors[index++] = "pauseBtn.image = 'm_pause_no";
	mainColors[index++] = "pauseBtn.hoverImage = 'm_pause_hov";
	mainColors[index++] = "pauseBtn.downImage = 'm_pause_do";
	mainColors[index++] = "set1.image = 'm_set1_no";
	mainColors[index++] = "set1.hoverImage = 'm_set1_hov";
	mainColors[index++] = "set1.downImage = 'm_set1_do";
	mainColors[index++] = "set1.disabledImage = 'm_set1_dis";
	mainColors[index++] = "set2.image = 'm_set2_no";
	mainColors[index++] = "set2.hoverImage = 'm_set2_hov";
	mainColors[index++] = "set2.downImage = 'm_set2_do";
	mainColors[index++] = "seek.backgroundImage = 'seek_slider";
	mainColors[index++] = "seek.thumbImage = 'seek_thumb";
	mainColors[index++] = "seek.thumbHoverImage = 'seek_thumb_hov";
	mainColors[index++] = "volume.image = 'volume";

function setMainColor( color )
{
	for(x=1; x < mainColors.length; x++)
	{
		eval( mainColors[x] + "_" + color + ".png'" );
	}
}	

function toggleColors()
{
	if("true"==theme.loadPreference("eColor"))
	{
		time.foregroundColor = "#99FF00";
		metadata.foregroundColor = "#99FF00";
		mainCover.visible = false;
		setMainColor('1')
		theme.savePreference("eColor", "false");
	}else{
		time.foregroundColor = "#ffffff";
		metadata.foregroundColor = "#ffffff";
		mainCover.visible = true;
		setMainColor('2')
		theme.savePreference("eColor", "true");
	}
}

var index = 1;

var plColors = new Array();
	plColors[index++] = "plSet.image = 'pl_set_no";
	plColors[index++] = "plSet.hoverImage = 'pl_set_hov";
	plColors[index++] = "plSet.downImage = 'pl_set_do";
	plColors[index++] = "plClose.image = 'f_close_no";
	plColors[index++] = "plClose.hoverImage = 'f_close_hov";
	plColors[index++] = "plClose.downImage = 'f_close_do";

function setPlColor( color )
{
	for(x=1; x < plColors.length; x++)
	{
		eval( plColors[x] + "_" + color + ".png'" );
	}
}

var plColorCheck = false;

function checkPLColor()
{
	if("true"==theme.loadPreference("eColor"))
	{
		if(plColorCheck)
		{
			//plColorCheck = false;
		}else{
			setPlColor('2');
			playlist1.foregroundcolor = "#ffffff";
			playlist1.itemPlayingBackgroundColor = "#ffffff"
			plColorCheck = true;
		}
	}
	else
	{
		if(plColorCheck)
		{
			setPlColor('1');
			playlist1.foregroundcolor = "#99FF00";
			playlist1.itemPlayingBackgroundColor = "#99FF00"
			plColorCheck = false;
		}else{
			//
		}
	}
}


var index = 1;

var visColors = new Array();
	visColors[index++] = "visSet.image = 'vis_set_no";
	visColors[index++] = "visSet.hoverImage = 'vis_set_hov";
	visColors[index++] = "visSet.downImage = 'vis_set_do";
	visColors[index++] = "visClose.image = 'f_close_no";
	visColors[index++] = "visClose.hoverImage = 'f_close_hov";
	visColors[index++] = "visClose.downImage = 'f_close_do";

function setVisColor( color )
{
	for(x=1; x < visColors.length; x++)
	{
		eval( visColors[x] + "_" + color + ".png'" );
	}
}

var visColorCheck = false;

function checkVisColor()
{
	if("true"==theme.loadPreference("eColor"))
	{
		if(visColorCheck)
		{
			//visColorCheck = false;
		}else{
			setVisColor('2')
			visColorCheck = true;
		}
	}
	else
	{
		if(visColorCheck)
		{
			setVisColor('1')
			visColorCheck = false;
		}else{
			//
		}
	}
}

var index = 1;

var eqColors = new Array();
	eqColors[index++] = "eqSet.image = 'eq_set_no";
	eqColors[index++] = "eqSet.hoverImage = 'eq_set_hov";
	eqColors[index++] = "eqSet.downImage = 'eq_set_do";
	eqColors[index++] = "eqSpeaker.image = 'eq_speaker_no";
	eqColors[index++] = "eqSpeaker.hoverImage = 'eq_speaker_hov";
	eqColors[index++] = "eqSpeaker.downImage = 'eq_speaker_do";
	eqColors[index++] = "balance.foregroundImage = 'eq_slider_3";
	eqColors[index++] = "truBass.foregroundImage = 'eq_slider_3";
	eqColors[index++] = "wowEffect.foregroundImage = 'eq_slider_3";

function setEqColor( color )
{
	for(x=1; x < eqColors.length; x++)
	{
		eval( eqColors[x] + "_" + color + ".png'" );
	}
}

function setEqSliderColor( color )
{
	for(x=1; x <= 10; x++)
	{
		eval( "eq" + x + ".foregroundImage = 'eq_slider_" + color + ".png'" );
	}
}

var eqColorCheck = false;

function checkEqColor()
{
	if("true"==theme.loadPreference("eColor"))
	{
		if(eqColorCheck)
		{
			//visColorCheck = false;
		}else{
			setEqColor('2');
			setEqSliderColor('2');
			balanceText.foregroundColor = "#ffffff";
			SrsTruBass.foregroundColor = "#ffffff";
			SrsWowEffect.foregroundColor = "#ffffff";
			eqPresetText.foregroundColor = "#ffffff";
			SrsSpeaker.foregroundColor = "#ffffff";
			eqColorCheck = true;
		}
	}
	else
	{
		if(eqColorCheck)
		{
			setEqColor('1');
			setEqSliderColor('1');
			balanceText.foregroundColor = "#99FF00";
			SrsTruBass.foregroundColor = "#99FF00";
			SrsWowEffect.foregroundColor = "#99FF00";
			eqPresetText.foregroundColor = "#99FF00";
			SrsSpeaker.foregroundColor = "#99FF00";
			eqColorCheck = false;
		}else{
			//
		}
	}
}

var index = 1;

var vidColors = new Array();
	vidColors[index++] = "vidZoom.image = 'vid_zoom_no";
	vidColors[index++] = "vidZoom.hoverImage = 'vid_zoom_hov";
	vidColors[index++] = "vidZoom.downImage = 'vid_zoom_do";
	vidColors[index++] = "vidClose.image = 'f_close_no";
	vidColors[index++] = "vidClose.hoverImage = 'f_close_hov";
	vidColors[index++] = "vidClose.downImage = 'f_close_do";
	vidColors[index++] = "vidDrawerButton.image = 'vid_drawer_no";
	vidColors[index++] = "vidDrawerButton.hoverImage = 'vid_drawer_hov";
	vidColors[index++] = "vidDrawerButton.downImage = 'vid_drawer_do";
	vidColors[index++] = "vidDrawerButton.hoverDownImage = 'vid_drawer_do_hov";
	vidColors[index++] = "brightness.thumbImage = 'vid_thumb";
	vidColors[index++] = "brightness.thumbHoverImage = 'vid_thumb_hov";
	vidColors[index++] = "contrast.thumbImage = 'vid_thumb";
	vidColors[index++] = "contrast.thumbHoverImage = 'vid_thumb_hov";
	vidColors[index++] = "saturation.thumbImage = 'vid_thumb";
	vidColors[index++] = "saturation.thumbHoverImage = 'vid_thumb_hov";
	vidColors[index++] = "hue.thumbImage = 'vid_thumb";
	vidColors[index++] = "hue.thumbHoverImage = 'vid_thumb_hov";
	vidColors[index++] = "vidDrawer.backgroundImage = 'vid_drawer";
	
function setVidColor( color )
{
	for(x=1; x < vidColors.length; x++)
	{
		eval( vidColors[x] + "_" + color + ".png'" );
	}
}

var vidColorCheck = false;

function checkVidColor()
{
	if("true"==theme.loadPreference("eColor"))
	{
		if(vidColorCheck)
		{
			//visColorCheck = false;
		}else{
			setVidColor('2')
			brightnessText.foregroundColor = "#ffffff";
			contrastText.foregroundColor = "#ffffff";
			saturationText.foregroundColor = "#ffffff";
			hueText.foregroundColor = "#ffffff";
			brightnessText.hoverForegroundColor = "#dfdfdf";
			contrastText.hoverForegroundColor = "#dfdfdf";
			saturationText.hoverForegroundColor = "#dfdfdf";
			hueText.hoverForegroundColor = "#dfdfdf";
			vidColorCheck = true;
		}
	}
	else
	{
		if(vidColorCheck)
		{
			setVidColor('1')
			brightnessText.foregroundColor = "#99FF00";
			contrastText.foregroundColor = "#99FF00";
			saturationText.foregroundColor = "#99FF00";
			hueText.foregroundColor = "#99FF00";
			brightnessText.hoverForegroundColor = "#7aa82f";
			contrastText.hoverForegroundColor = "#7aa82f";
			saturationText.hoverForegroundColor = "#7aa82f";
			hueText.hoverForegroundColor = "#7aa82f";
			vidColorCheck = false;
		}else{
			//
		}
	}
}


