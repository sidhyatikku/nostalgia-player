/*

*/

function mutePlayer()
{
	if(player.settings.mute)
	{
		player.settings.mute = !player.settings.mute
		btnTop.downImage = "btn_sound.png"; 
	}
	else
	{
		player.settings.mute = !player.settings.mute
		btnTop.downImage = "btn_nosound.png"; 
	}
}

function onLoadPreview()
{
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";
	theme.currentViewID = "controlView";
}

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

	//checkControlPlayerState();
}

var controlStatus = true;

function checkViewStatus()
{
	if(controlStatus)
	{
		checkControlPlayerState();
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
				
				}
				break;
			}
		}
}

// intro sequence;

var introStatus = false;
function timerEvent()
{
	if(!introStatus)
	{
		shutterAnim.backgroundImage = "shutter_open.gif";
		view.timerInterval = 50;
		introStatus = !introStatus;
	    checkSoundPref('shutter_open.wav');
	}
	else
	{
		checkOnState()
	}
}

function checkOnState()
{
	if ("true"==theme.loadPreference("plViewer"))
	{
		plOn.visible = true;
	}else{
		plOn.visible = false;
	}

	if ("true"==theme.loadPreference("eqViewer"))
	{
		eqOn.visible = true;
	}else{
		eqOn.visible = false;
	}

	if ("true"==theme.loadPreference("visViewer"))
	{
		visOn.visible = true;
	}else{
		visOn.visible = false;
	}

	if ("true"==theme.loadPreference("infoViewer"))
	{
		infoOn.visible = true;
	}else{
		infoOn.visible = false;
	}
}

var shutterStatus = false;

function toggleShutter()
{
	if(!shutterStatus)
	{
		shutterAnim.backgroundImage = "shutter_close.gif";
		shutterStatic.visible = true;
		shutterButton.upToolTip = locOpenShutter.toolTip;
		mainBackFrame.visible = false;
		shutterStatus = !shutterStatus;
        checkSoundPref('shutter_close.wav')
	}
	else
	{
		shutterAnim.backgroundImage = "shutter_open.gif";
		shutterStatic.visible = false;
		shutterButton.upToolTip = locCloseShutter.toolTip;
		mainBackFrame.visible = true;
		shutterStatus = !shutterStatus;
        checkSoundPref('shutter_open.wav')
	}
}

function onLoadMain(){
	SoundNum.value = player.settings.volume;
	
	loadSoundPrefValue();
	loadMainPrefs();
	theme.savePreference("vidViewer", "false");
	checkPlayerState();
	updateMetadata('status');

	setTimeStatus();
	
	if(player.settings.mute)
	{
	//	player.settings.mute = !player.settings.mute
		btnTop.downImage = "btn_nosound.png"; 
	}
}

function setTimeStatus()
{

	if('--'==theme.loadPreference('seekStatus'))
	{
		theme.savePreference('seekStatus','false');
	}
	
	if('false'==theme.loadPreference('seekStatus'))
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

function checkPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
				playBackAnim.alphaBlendTo(0,500);
				break;
			case 3: 	//playing
			/*
				if("true"==theme.loadPreference("vidCheck")){
					theme.openView('videoView');
				}
				//mainPlaybackAnim.backgroundImage = "m_playback.gif";
				if(("false"==theme.loadPreference("vidViewer"))&&player.currentMedia.ImageSourceWidth>0){
					theme.openView('videoView');
					if("true"==theme.loadPreference("visViewer")){
					    theme.savePreference("visViewer", "false");
						theme.closeView( "visView" );
					}
					break
				}
				*/
				
				playBackAnim.alphaBlendTo(255,500);
				break;
			}
		}


	if (!player.controls.isAvailable("Stop")) {
		//mainPlaybackAnim.backgroundImage = "m_idle.gif";
		playBackAnim.alphaBlendTo(0,500);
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

function drawSeekDigits( seconds )
{
	if(player.currentPlaylist.count==0) return;

	if('true'==theme.loadPreference('seekStatus'))
    {
        seconds = player.currentMedia.duration - seconds;
    }

	frame = 15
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

    if('true'==theme.loadPreference('seekStatus'))
    {
        timeDash.visible = false;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeElapsed.toolTip;
		theme.savePreference('seekStatus','false');
		
    }
    else
    {
        timeDash.visible = true;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeRemaining.toolTip;
		theme.savePreference('seekStatus','true');
		
    }

	seconds = seek.value;

	drawSeekDigits( seconds );
	
}

//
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


// button and hotkey definitions

// open file
function openFile()
{
	var media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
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
			openFile();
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


	player.settings.mute = false;
	btnTop.downImage = "btn_sound.png"; 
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


function volChange(action)
{
	if (action == 1)
	{
		if(player.settings.volume < 95)
		{
			player.settings.volume+=5;
		}else{
			player.settings.volume = 100;
		}
	}
	else
	{
		if(player.settings.volume > 5)
		{
			player.settings.volume-=5;
		}else{
			player.settings.volume = 0;
		}
		player.settings.mute = false;
	}
	SoundNum.value = player.settings.volume;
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
/*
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
*/

	theme.savePreference("exitView", "false");

	var _seekStatus = theme.loadPreference('seekStatus');

	if (_seekStatus != '--')
	{
		seekStatus = (_seekStatus.toLowerCase() == 'true') ? false : true;
	} else {
		seekStatus = true;
	}

	SetTimeShowState();
	checkOnState();
}

function saveMainPrefs() {
	theme.savePreference("exitView", "true");
	theme.savePreference('seekStatus',seekStatus);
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

}

function savePlPrefs(){
	saveViewSize('plWidth','plHeight');
}

// eq settings
function loadEQPrefs(){
	theme.savePreference( 'eqViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;
	setPresetText();

	//var speaker = eq.speakerSize;
	//eval("speakerText.image='speaker_" + speaker + ".png'");
	
		if(eq.enhancedAudio)
	{
		setSrsOn()
	}
	else
	{
		setSrsOff('0')
	}
}

function eqKey(event,level){
	switch(event.keyCode){
		case 38: // up
		case 39:
			eval("eq.gainLevel" + level + "++");
			break;
		case 40: // down
		case 37:
			eval("eq.gainLevel" + level + "--");
			break;
	}
	setPresetText();
}

function sliderKey(event,id,val)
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

function setPresetText()
{
	//var preset = eq.currentPreset;
	//eval("presetText.image='eq_" + preset + ".png'" );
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
		setSrsOn()
	}
	else
	{
		setSrsOff('300')
	}
}

function setSrsOn()
{
	eq.enhancedAudio = true;
	txttruBass.foregroundColor = "#FFFFFF";
	txtwowEffect.foregroundColor = "#FFFFFF";
	txtSpeaker.foregroundColor = "#FFFFFF";
	btnSpeaker.image = "next-speaker-size-no.jpg";
	btnSpeaker.hoverImage = "next-speaker-size-on.jpg";
	btnSpeaker.downImage = "next-speaker-size-do.jpg";
		
	//speakerText.alphaBlendTo(255,300);
	//btnLabelTruBass.alphaBlendTo(255,300);
	//btnLabelWowEffect.alphaBlendTo(255,300);
	truBass.visible = wowEffect.visible = true;
//	btnLabelSRS.alphaBlendTo(255,300);
	//truBass.alphaBlendTo(255,300);
	//wowEffect.alphaBlendTo(255,300);
	btnSrs.down = true;
	wowEffect.cursor = "hand";
	truBass.cursor = "hand";
}

function setSrsOff(speed)
{
	eq.enhancedAudio = false;
	txttruBass.foregroundColor = "#777777";
	txtwowEffect.foregroundColor = "#777777";
	txtSpeaker.foregroundColor = "#777777";
	btnSpeaker.image = "sbs-no-disable.png";
	btnSpeaker.hoverImage = "sbs-no-disable.png";
	btnSpeaker.downImage = "sbs-no-disable.png";
	//speakerText.alphaBlendTo(100,speed);
	//truBass.alphaBlendTo(100,speed);
	//wowEffect.alphaBlendTo(100,speed);
	//btnLabelTruBass.alphaBlendTo(100,speed);
	//btnLabelWowEffect.alphaBlendTo(100,speed);
//	btnLabelSRS.alphaBlendTo(100,speed);
	truBass.visible = wowEffect.visible = false;
	btnSrs.down = false;
	wowEffect.cursor = "system";
	truBass.cursor = "system";
}


// visualizations
function loadVisPrefs(){
	theme.savePreference( 'visViewer', "true" );
	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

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
	visEffectsText.alphaBlendTo(0, 500);
	//visEffectsText.visible = false;
	visView.timerInterval = 0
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
	toggleVidDrawer('0');
	checkVidDrawer();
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

	view.width = viewWidth + 26;
	view.height = viewHeight + 165;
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
                vidBack.alphaBlend = 0;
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

	if (!player.controls.isAvailable("Stop"))
	{
		videoFrame.visible = false;
		vidResize.enabled = false;
		vidZoom.enabled = false;
		vidBack.visible = true;
        vidBack.alphaBlendTo(255,600);
		view.width = 304;
		view.height = 333;
		
	}

}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-118,speed);
		vidDrawerButtonSub.moveTo(0,view.height-23,speed);
		vidDrawerFrame.visible = true;
		vidDrawerButton.down = true;
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-233,speed);
		vidDrawerButtonSub.moveTo(0,view.height-139,speed);
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}

function loadInfoPrefs(){
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;

}

// nav menu

var infoGo = 0;

function showInfo(menu,nav,infoGo){
	//infoMenuBack.visible = menu;
	//infoNavSub.visible = infoNavSub2.visible = nav;
	menuBack.visible = false;
	//menuBack.visible = !menu;
	
	menuBack.backgroundImage = "c_back.jpg";
	switch(infoGo){
		case 0:
			//infoSub.backgroundImage = "";
			menuBack.visible = true;
			//menuBackButtons.visible = true;
			infoSub.alphaBlendTo(0,500);
			link1.visible = false;
			link2.visible = false;
			break;
		case 1:
			infoMode = 1;	// gallery
			navGo = 1;
			navLimit = 7;
			link1.visible = true;
			link2.visible = false;
			infoNavNext();
			break;
		case 2:
			infoMode = 2;	// web
			navGo = 1;
			navLimit = 1;
			link1.visible = false;
			link2.visible = true;
			infoNavNext();
			break;

		
	}
}

navGo = 1;

function infoNavNext(){
	infoSub.alphaBlend = 50;
	//infoSub.backgroundImage = "c_sub_" + infoMode + "_" + navGo + ".jpg";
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
	/*if(navGo==1){
		navPrev.enabled = false;
		navNext.enabled = true;
	}else if(navGo==navLimit && infoMode==infoMode){	// enable / disable sections
		navNext.enabled = false;
		navPrev.enabled = true;
	}else{
		navNext.enabled = true;
		navPrev.enabled = true;
	}*/

	infoSub.alphaBlendTo(255,400);
}

function endAlphaBlend(){

	if(infoMode==2&&navGo==1&&infoSub.alphaBlend==255)link1.visible = true;
//	if(infoMode==3&&navGo==1&&infoSub.alphaBlend==255)link2.visible = true;
//	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link3.visible = true;

	if(infoSub.alphaBlend==0)return;
	menuBack.backgroundImage = infoSub.backgroundImage;
	
}



// new declarations:

/*
	visuals window load & exit
*/

function onLoadVis(){
	theme.savePreference( 'visViewer', "true" );

	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

	getVisMeta();
	getVisRating();
	setVisEffectsText();
}

function onCloseVis(){
	mediacenter.effectType = visEffects.currentEffectType;
	mediacenter.effectPreset = visEffects.currentPreset;

	saveViewSize('visWidth','visHeight');
}

function onChangeVisualsPlayerState(){

	if (player){
		switch (player.playState){
			case 2: // paused
			case 3: 	//playing
				//visMask.visible = true;
				if(player.currentMedia.ImageSourceWidth>0){
					theme.savePreference('visViewer', "false");
					view.close();
				}
				getVisMeta()
				break;

			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		//visMask.visible = false;
		//getVisMeta()
	}
}


function getVisMeta()
{
	if (player.currentPlaylist.count==0)
	{
		visArtist.value = locNoPl.value;
		visAlbum.value = "";
		refreshRating();
		hideRating();
		return;
	}
	//if(player.openState!=13) return;
	
	var metaAuthor = player.currentMedia.getItemInfo("author");
	var metaAlbum = player.currentmedia.name;
	//var metaAlbum = player.currentMedia.getItemInfo("album");
	
	if (metaAuthor!="" || metaAlbum!="")
	{
		visArtist.value = metaAuthor;
		visAlbum.value = metaAlbum;
	}
	
	getVisRating();
}

function getVisRating()
{

	if (player.currentPlaylist.count==0)
	{
		hideRating()
		
		return;
	}
	else if(blankRate1.visible==false)
	{
		blankRate1.visible = blankRate2.visible = blankRate3.visible = blankRate4.visible = blankRate5.visible = true
		emptyRate.visible = false;
		
	}
	else
	{
		emptyRate.visible = false;
	}


	var usrRating = player.currentMedia.getItemInfo("UserRating");
	var wmpRating = player.currentMedia.getItemInfo("UserEffectiveRating");

	wmpRating = Math.round(wmpRating * 0.05);

	refreshRating();

	if(usrRating==0)
	{
		visRateText.value = locRate.value;
		
		if(wmpRating!=0)
		{
			for(x=1; x <= wmpRating; x++ )
			{
				//eval( starRate[x] );
				eval("autoRate" + x + ".visible='true'" );
			}
			visRateText.value = locAutoRate.value;
		}
		return;
	}
	else //if(usrRating != 0)
	{
		usrRating = Math.round(usrRating * 0.05);

		for(x=1; x <= usrRating; x++ )
		{
			//eval( starRate[x] );
			eval("rate" + x + ".visible='true'" );
		}
	}

	if(wmpRating != 0)
	{
		for(x=1; x <= wmpRating; x++ )
		{
			//eval( starRate[x] );
			eval("autoRate" + x + ".visible='true'" );
		}
	}
	
	visRateText.value = locRating.value;
}

function rateSong(val)
{
	player.currentMedia.setItemInfo("UserRating", val );

	getVisRating();

	visRateText.value = locRated.value;
}

function refreshRating()
{
	rate1.visible = rate2.visible = rate3.visible = rate4.visible = rate5.visible = false;
	autoRate1.visible = autoRate2.visible = autoRate3.visible = autoRate4.visible = autoRate5.visible = false;
}

function hideRating()
{
	blankRate1.visible = blankRate2.visible = blankRate3.visible = blankRate4.visible = blankRate5.visible = false;
	emptyRate.visible = true;
		
	visRateText.value = "";
}

function setVisEffectsText()
{
	//visEffectsText.alphaBlendTo(255,200)

	var effectName = visEffects.currentEffectTitle;
	var presetName = visEffects.currentPresetTitle;
	
	visEffectsText.value = effectName + " - " + presetName;
	
	//view.timerInterval = 6000;
}

function showVisEffectsText()
{
	visEffectsText.alphaBlendTo(255,200);
}

function hideVisEffectsText(){
	
	visEffectsText.alphaBlendTo(0,500);
	//view.timerInterval = 0;
}

function showVisElements()
{
	visMeta.alphaBlendTo(255,200);
	visRating.alphaBlendTo(255,200);
}

function hideVisElements()
{
	if(player.openState!=13) return;
	
	visMeta.alphaBlendTo(0,400);
	visRating.alphaBlendTo(0,400);
}

function onChangeVis(){
	visEffectsText.visible = true;
	visEffectsText.value = visEffects.currentEffectTitle + " - " + visEffects.currentPresetTitle;
	visEffectsText.alphaBlendTo(255,500);
	visView.timerInterval = 6000;
}

function onLoadSkinPreview()
{
	if(player){}
	view.width = 0;
	view.height = 0;
	view.backgroundImage = "";
	theme.currentViewID = "controlView";
}

function onLoadInfo()
{
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;
}

function setTextLinkColor(cr)
{
	txtlink.foregroundColor = cr;
}

function setTextMailColor(cr)
{
	txtmail.foregroundColor = cr;
}
