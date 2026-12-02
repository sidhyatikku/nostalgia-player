/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	Catwoman
*/

/*
	custom methods
*/

function introStart()
{
	toggleShutter();
	view.timerInterval = 0;
}

var shutterStatus = false;

function toggleShutter()
{
	if(shutterStatus)
	{
		shutterSub.backgroundImage = "m_shutter_close.gif";
		shutterStatic.visible = true;
		
		btnLogo.visible = volume.visible = mute.visible = seek.visible = false;
		shutterStatus = !shutterStatus;
		btnShutter.upToolTip = locOpenShutter.toolTip
		checkSoundPref('shutter.wav')
	}
	else
	{
		shutterSub.backgroundImage = "m_shutter_open.gif";
		shutterStatic.visible = false;
		
		btnLogo.visible = volume.visible = mute.visible = seek.visible = true;
		shutterStatus = !shutterStatus;
		btnShutter.upToolTip = locCloseShutter.toolTip
		checkSoundPref('shutter2.wav')
	}
}

/*
	skin preview
*/

function onLoadSkinPreview()
{
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";
	theme.currentViewID = "controlView";
}

/*
	skin startup & exit / (remote) control view
*/
function onLoadSkin()
{
	theme.savePreference("vidViewer", "false");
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

	theme.openView('mainView');

}

function onCloseSkin()
{
	theme.savePreference("exitView", "false");
}

var controlStatus = true;

function checkRemoteViewStatus()
{
	if(controlStatus)
	{
		onChangeControlPlayerState();
		controlStatus = !controlStatus;
	}
	else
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
	//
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
}


function onChangeControlPlayerState(){

	if (player)
	{
		switch (player.playState)
		{

			case 2:
			case 3: 	//playing

				if(("false"==theme.loadPreference("vidViewer"))&&player.currentMedia.ImageSourceWidth>0)
				{
					theme.openView('videoView');
				
				}
				break;
		}
	}
}

/*
	main mode startup & exit
*/

function onLoadMain(){

	volume.value = player.settings.volume;
	loadSoundPref();

	var _seekStatus = theme.loadPreference('seekStatus');

	if (_seekStatus != '--')
	{
		seekStatus = (_seekStatus.toLowerCase() == 'true') ? false : true;
	} else {
		seekStatus = true;
	}

	SetTimeShowState();

	theme.savePreference("exitView", "false");

	onChangeMainPlayerState();
	updateMetadata('status');

}


function onCloseMain() {
	theme.savePreference("exitView", "true");
	theme.savePreference('seekStatus',seekStatus);
}


function onChangeMainPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
			case 3: 	//playing

				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		
	}

}


/*
	other view methods
*/

// sound preferences
function loadSoundPref(){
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


var seekStatus = true;

function drawSeekDigits( seconds )
{
	if(player.currentPlaylist.count==0) return;

	if( !seekStatus )
    {
        seconds = player.currentMedia.duration - seconds;
    }

	frame = 11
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

    seekStatus = !seekStatus;

    if( seekStatus )
    {
        timeDash.visible = false;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeElapsed.toolTip;
    }
    else
    {
        timeDash.visible = true;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeRemaining.toolTip;
    }

	seconds = seek.value;

	drawSeekDigits( seconds );
}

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

function openMediaFile(media)
{
	if(media=='file')media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if(media)
	{
		player.URL = media;
		player.controls.play();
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

function onShuffRepeatModeChange()
{
	if(player.settings.getMode('shuffle'))
	{
		btnShuffle.down = true;
	}else{
		btnShuffle.down = false;
	}

	if(player.settings.getMode('loop'))
	{
		btnRepeat.down = true;
	}else{
		btnRepeat.down = false;
	}
}


function onVolKeyPress(event)
{
	switch(event.keycode)
	{
		case 37:
		case 38:
			if(player.settings.volume < 95)
			{
				player.settings.volume+=5;
			}else{
				player.settings.volume = 100;
			}
			break;
		case 39:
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

function onSeekKeyPress(event)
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

/*
	view global methods
*/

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

function onViewClose(id)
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

function onHotKeyPress()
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
			openMediaFile();
			break;
	}
}

function onViewResize(event)
{

	var size = 20
	
	switch(event.keycode)
	{
		case 37:
			view.width-=size;
			break;
		case 38:
			view.height-=size
			break;
		case 39:
			view.width+=size;
			break;
		case 40:
			view.height+=size;
			break;
	}
}

function onSliderKeyPress(event,id,val)
{
	switch(event.keyCode){
		case 39:
		case 38: // up
			eval(id + "+=" + val);
			break;
		case 40: // down
		case 37:
			eval(id + "-=" + val);
			break;
	}
}

/*
	playlist window load & exit
*/

function onLoadPl()
{
	theme.savePreference( 'plViewer', "true" );

	playlist1.backgroundColor = "#1b1a21";
	playlist1.foregroundcolor = "#fbfbfb";
	playlist1.itemPlayingColor = "#fbfbfb"
	playlist1.itemPlayingBackgroundColor = "#375a82"
	playlist1.disabledItemColor = "#b4b4c1"

	autoSizeView('plWidth','plHeight');

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

}

function onClosePl()
{
	saveViewSize('plWidth','plHeight');
}

/*
	visuals window load & exit
*/

function onLoadVis(){
	theme.savePreference( 'visViewer', "true" );

	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

}

function onCloseVis(){
	mediacenter.effectType = visEffects.currentEffectType;
	mediacenter.effectPreset = visEffects.currentPreset;

	saveViewSize('visWidth','visHeight');
}

function onChangeVisualsPlayerState(){

	if (player){
		switch (player.playState){
			case 3: 	//playing
				//visMask.visible = true;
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

function onChangeVis(){
	visEffectsText.visible = true;
	visEffectsText.value = visEffects.currentEffectTitle + ": " + visEffects.currentPresetTitle;
	visView.timerInterval = 6000;
}

function hideVisText(){
	visEffectsText.visible = false;
	visView.timerInterval = 0;
}

/*
	equalizer window load & exit
*/

function onLoadEq(){
	theme.savePreference( 'eqViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;

	var speaker = eq.speakerSize;
	eval("speakerText.image='speaker_" + speaker + ".png'");

	if(!eq.enhancedAudio)
	{
		speakerText.alphaBlendTo(100,0);
		btnLabelTruBass.alphaBlendTo(100,0);
		btnLabelWowEffect.alphaBlendTo(100,0);
		truBass.visible = wowEffect.visible = false;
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

	var speaker = eq.speakerSize;
	eval("speakerText.image='speaker_" + speaker + ".png'");
}

function setSrsEffect()
{
	eq.enhancedAudio = !eq.enhancedAudio

	if(eq.enhancedAudio)
	{
		speakerText.alphaBlendTo(255,300);
		btnLabelTruBass.alphaBlendTo(255,300);
		btnLabelWowEffect.alphaBlendTo(255,300);
		truBass.visible = wowEffect.visible = true;
	}
	else
	{
		speakerText.alphaBlendTo(100,300);
		btnLabelTruBass.alphaBlendTo(100,300);
		btnLabelWowEffect.alphaBlendTo(100,300);
		truBass.visible = wowEffect.visible = false;
	}
}

function onEqKeyPress(event,level)
{
	switch(event.keyCode)
	{
		case 38: // up
		case 39: // right
			eval("eq.gainLevel" + level + "++");
			break;
		case 40: // down
		case 37: // left
			eval("eq.gainLevel" + level + "--");
			break;
	}
}

/*
	video load & exit
*/

function onLoadVid(){
	theme.savePreference( 'vidViewer', "true" );
	theme.savePreference("vidCheck", "true");

	var _drawerStatus = theme.loadPreference('drawerStatus');

	if (_drawerStatus != '--') {
		drawerStatus = (_drawerStatus.toLowerCase() == 'true') ? false : true;
	} else {
		drawerStatus = true;
	}

	checkSnapStatus();
	onChangeVidPlayerState();
	updateZoomToolTip();
	toggleVidDrawer('0');
	checkVidDrawer();
}

function onCloseVid(){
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

function onVidSetSize(){
    theme.savepreference( "videoWidth", view.width );
    theme.savepreference( "videoHeight", view.height );
	theme.savePreference("vidSnapper" , "false");
	btnZoom.upToolTip = vidSetTip.toolTip;
	mediacenter.videoZoom = 50;
}

function onVideoZoom(){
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

	btnZoom.upToolTip = vidZoomIn.toolTip + mediacenter.videoZoom + vidZoomMid.toolTip;

	if(mediacenter.videoZoom < 76){
		nextZoom = 100;
	}else if(mediacenter.videoZoom <101){
		nextZoom = 150;
	}else if(mediacenter.videoZoom < 156){
		nextZoom = 200;
	}else{
		nextZoom = 75;
	}

	btnZoom.upToolTip += nextZoom + vidZoomOut.toolTip;
	
	if("false"==theme.loadPreference("vidSnapper")){
		btnZoom.upToolTip = vidSetTip.toolTip;
	}
}

function SnapToVideo(){

	theme.savePreference("vidSnapper" , "true");

	var zoom = mediacenter.videoZoom;
	var viewWidth = (player.currentMedia.imageSourceWidth * (zoom/100.00));
	var viewHeight = (player.currentMedia.imageSourceHeight * (zoom/100.00));

	view.width = viewWidth + 49;
	view.height = viewHeight + 174;
}

function checkSnapStatus(){
	if(player.openState!=13) return;
	if("false"==theme.loadPreference("vidSnapper")){
		loadVidSize();
	}else{
		SnapToVideo();
	}
}

function onChangeVidPlayerState(){
	if (player){
		switch (player.playState){
			case 2:
			case 3: 	//playing
				if(!player.currentMedia.ImageSourceWidth>0){
					theme.savePreference('vidViewer', "false");
					theme.savePreference("vidCheck", "false");
					view.close();
					break;
				}
				vidBack.visible = false;
               // vidBack.alphaBlend = 0;
				videoWin.visible = true;
				if(!player.fullScreen){
					checkSnapStatus();
				}
				
				btnVidResize.enabled = true;
				btnZoom.enabled = true;
				// DEBUG::DEBUG
				return;
				break;
			case 8:
				return;
				break;
			}
	
		}

	if (!player.controls.isAvailable("Stop"))
	{
		videoWin.visible = false;
		btnVidResize.enabled = false;
		btnZoom.enabled = false;
		vidBack.visible = true;
        //vidBack.alphaBlendTo(255,600);
		view.width = 329;
		view.height = 359;
		
	}

}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-121,speed);
		vidDrawerButtonSub.moveTo(0,view.height-20,speed);
		vidDrawerFrame.visible = true;
		btnVidDrawer.down = true;
		btnVidDrawer.downImage = "vid_drawer_do.png";
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-242,speed);
		vidDrawerButtonSub.moveTo(0,view.height-127,speed);
		btnVidDrawer.downImage = "vid_drawer_do1.png";
		drawerStatus = !drawerStatus;
	}
}

/*
	info mode start & exit
*/

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}

function onLoadInfo()
{
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;
}

// nav menu config

var infoGo = 0;

function showInfo(menu,nav,infoGo){
	infoMenuBack.visible = menu;
	infoNavSub.visible = infoNavSub2.visible = nav;
	menuBackButtons.visible = false;
	//menuBack.visible = !menu;
	
	menuBack.backgroundImage = "c_back.jpg";
	switch(infoGo){
		case 0:
			//infoSub.backgroundImage = "";
		//	menuBack.visible = true;
			menuBackButtons.visible = true;
			infoSub.alphaBlendTo(0,500);
			link1.visible = link2.visible = false;
			break;
		case 1:
			infoMode = 1;	// gallery
			navGo = 1;
			navLimit = 8;
			infoNavNext();
			break;
		case 2:
			infoMode = 2;	// trailer
			navGo = 1;
			navLimit = 1;
			infoNavNext();
			break;
		case 3:
			infoMode = 3;	// story
			navGo = 1;
			navLimit = 3;
			infoNavNext();
			break;
		case 4:
			infoMode = 4;	// web
			navGo = 1;
			navLimit = 1;
			infoNavNext();
			break;
		
	}
}

navGo = 1;

function infoNavNext(){
	infoSub.alphaBlend = 50;
	infoSub.backgroundImage = "c_sub_" + infoMode + "_" + navGo + ".jpg";
	navCheck();

	//link1.visible = link2.visible = link3.visible = false;
}

function infoNavPrev(){
	infoSub.alphaBlend = 50;
	infoSub.backgroundImage = "c_sub_" + infoMode + "_" + navGo + ".jpg";
	navCheck();

	//link1.visible = link2.visible = link3.visible = false;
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

	infoSub.alphaBlendTo(255,400);
}

// menu exclusions...

function endAlphaBlend(){

	if(infoMode==2&&navGo==1&&infoSub.alphaBlend==255)link1.visible = true;
	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link2.visible = true;
//	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link3.visible = true;

	if(infoSub.alphaBlend==0)return;
	menuBack.backgroundImage = infoSub.backgroundImage;
	
}


