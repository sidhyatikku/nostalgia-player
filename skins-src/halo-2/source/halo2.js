/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	Halo 2
*/

var introStatus = false;

function introStart()
{
	if("true"==theme.loadPreference("soundFX")&&(0==introStatus))
	{
		checkSoundPref('shutter_intro.wav')
		view.timerInterval = 8000;
		introStatus = !introStatus;
	}else{
		shutterSub.backgroundImage = "m_shutter_open.gif";
		shutterStatic.visible = false;
		mainBackGroup2.visible = true;
		//btnLogo.visible = volume.visible = mute.visible = seek.visible = true;
		shutterStatus = !shutterStatus;
		btnShutter.upToolTip = locCloseShutter.toolTip
		
		theme.savePreference('infoStart', 'true');
		view.timerInterval = 0;
	}
}

var shutterStatus = false;

function toggleShutter()
{
	if(shutterStatus)
	{
		shutterSub.backgroundImage = "m_shutter_close.gif";
		shutterStatic.visible = true;
		mainBackGroup2.visible = false;
		//btnLogo.visible = volume.visible = mute.visible = seek.visible = false;
		shutterStatus = !shutterStatus;
		btnShutter.upToolTip = locOpenShutter.toolTip
		checkSoundPref('shutter_open.wav')
	}
	else
	{
		shutterSub.backgroundImage = "m_shutter_open.gif";
		shutterStatic.visible = false;
		mainBackGroup2.visible = true;
		//btnLogo.visible = volume.visible = mute.visible = seek.visible = true;
		shutterStatus = !shutterStatus;
		btnShutter.upToolTip = locCloseShutter.toolTip
		checkSoundPref('shutter_close.wav')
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
	//theme.currentViewID = "controlView";
	checkPlayerVersion();
}

// check player version....
// upgrade view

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


/*
	skin startup & exit / (remote) control view
*/

function onLoadSkin()
{

	theme.savePreference("vidViewer", "false");
	theme.savePreference("exitView", "false");
	theme.savePreference('infoStart', 'false');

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
		if("true"==theme.loadPreference("remoteCallVidRemote"))
		{
			toggleView('vidRemoteView','vidRemoteViewer')
			theme.savePreference("remoteCallVidRemote", "false");
		}
		if("true"==theme.loadPreference("remoteCallVidRemoteStart"))
		{
			theme.openView( 'vidRemoteView' );
			theme.savePreference("remoteCallVidRemoteStart", "false");
		}
		if("false"==theme.loadPreference("vidViewer")&&"true"==theme.loadPreference("vidRemoteViewer"))
		{
			theme.closeView( 'vidRemoteView' );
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

	theme.savePreference("exitView", "false");

	onChangeMainPlayerState();
	updateMetadata('status');

	var prefStatus = theme.loadPreference( 'seekStatus' )
	
	if( prefStatus != '--' )
	{
		seekStatus = ( prefStatus.toLowerCase() == 'true') ? false : true;
	}
	else
	{
		seekStatus = true
	}

	SetTimeShowState();

}


function onCloseMain() {
	theme.savePreference("exitView", "true");
	theme.savePreference('seekStatus',seekStatus);
}


function onChangeMainPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
				
				break;
			case 3: 	//playing
				
				break;
			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		//btnPlay.visible = true;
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

	frame = 19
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

function openMediaFile( media )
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


function onVolKeyPress(event)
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

/*
	playlist window load & exit
*/

function onLoadPl()
{
	theme.savePreference( 'plViewer', "true" );

	playlist1.backgroundColor = "#2e2e2e";
	playlist1.foregroundcolor = "#fec017";
	playlist1.itemPlayingColor = "#000000";
	playlist1.itemPlayingBackgroundColor = "#fec017";
	playlist1.disabledItemColor = "#666666";
	playlist1.statusTextColor = "#fec017";
	// break;
	playlist1.statusColor="#000000";
	//break;
	playlist1.itemSelectedBackgroundColor = "#a0a0a0";
	playlist1.itemSelectedColor = "#2e2e2e";
	playlist1.itemSelectedBackgroundFocusLostColor = "#2e2e2e"
	playlist1.itemSelectedFocusLostColor = "#a0a0a0";
	
	autoSizeView('plWidth','plHeight');

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

}


function onClosePl()
{
	saveViewSize('plWidth','plHeight');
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
		speakerText.alphaBlendTo(70,0);
		btnLabelTruBass.alphaBlendTo(70,0);
		btnLabelWowEffect.alphaBlendTo(70,0);
		btnLabelSRS.alphaBlendTo(70,0);
		truBass.visible = wowEffect.visible = false;
	}
	
	setPresetText();
}

function setPresetText()
{
	var preset = eq.currentPreset;
	eval("presetText.image='eq_" + preset + ".png'" );
}

function updateBalToolTip(){
	balance.toolTip = "";
	balance.toolTip += player.settings.balance;
}

function toggleEqXfade()
{
	// reserved 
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
		btnLabelSRS.alphaBlendTo(255,300);
	}
	else
	{
		speakerText.alphaBlendTo(70,300);
		btnLabelTruBass.alphaBlendTo(70,300);
		btnLabelWowEffect.alphaBlendTo(70,300);
		btnLabelSRS.alphaBlendTo(70,300);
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
	setPresetText();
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
	visName.alphaBlendTo(200,200)

	var effectName = visEffects.currentEffectTitle;
	var presetName = visEffects.currentPresetTitle;
	
	visEffectName.value = effectName + " - " + presetName;
	
	view.timerInterval = 6000;
}

function hideVisEffectsText(){
	
	visName.alphaBlendTo(0,500);
	view.timerInterval = 0;
}

function showVisElements()
{
	visMeta.alphaBlendTo(200,200);
	visRating.alphaBlendTo(200,200);
}

function hideVisElements()
{
	if(player.openState!=13) return;
	
	visMeta.alphaBlendTo(0,400);
	visRating.alphaBlendTo(0,400);
}

/*
	video load & exit
*/

function onLoadVid(){
	theme.savePreference( 'vidViewer', "true" );

	if("true"==theme.loadPreference("vidRemoteViewer"))
	{
		theme.savePreference('remoteCallVidRemoteStart', 'true');
	}
/*
	var prefStatus = theme.loadPreference( 'drawerStatus' )
	
	if( prefStatus != '--' )
	{
		drawerStatus = ( prefStatus.toLowerCase() == 'true') ? false : true;
	}
	else
	{
		drawerStatus = true
	}
*/
	checkSnapStatus();
	onChangeVidPlayerState();
	updateZoomToolTip();
//	toggleVidDrawer('0');
//	checkVidDrawer();

}

function onCloseVid(){
//	theme.savePreference('drawerStatus',drawerStatus);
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

	view.width = viewWidth + 43;
	view.height = viewHeight + 81;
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
					view.close();
					break;
				}
				vidBack.visible = false;
            	vidBack.alphaBlend = 0;
				videoFrame.visible = true;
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
		videoFrame.visible = false;
		btnVidResize.enabled = false;
		btnZoom.enabled = false;
		vidBack.visible = true;
		vidBack.alphaBlendTo(255,600);
		view.width = 406;
		view.height = 208;
		
	}

}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-82,speed);
		
		vidDrawerFrame.visible = true;
		btnVidDrawer.down = true;
		btnVidDrawer.downImage = "vid_drawer_do1.png";
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-164,speed);
		
		btnVidDrawer.downImage = "vid_drawer_do.png";
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}


/*

*/

function onLoadRemote()
{
	theme.savePreference( 'vidRemoteViewer', "true" );
}

function onCloseRemote()
{

}

function onLoadInfo()
{
	if('true'==theme.loadPreference('infoStart'))
	{
		checkSoundPref('imode.wav');
	}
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
			link1.visible = false;
			break;
		case 1:
			infoMode = 1;	// story
			navGo = 1;
			navLimit = 2;
			infoNavNext();
			infoNavSub.left = menuBack.left+41;
			infoMenuBack.left = menuBack.left+88;
			infoNavSub2.left = menuBack.left+220;
			break;
		case 2:
			infoMode = 2;	// screenshots
			navGo = 1;
			navLimit = 9;
			infoNavNext();
			infoNavSub.left = menuBack.left+76;
			infoMenuBack.left = menuBack.left+123;
			infoNavSub2.left = menuBack.left+255;
			break;
		case 3:
			infoMode = 3;	// links
			navGo = 1;
			navLimit = 1;
			infoNavNext();
			infoNavSub.left = menuBack.left+41;
			infoMenuBack.left = menuBack.left+88;
			infoNavSub2.left = menuBack.left+220;
			break;
		case 4:
			infoMode = 4;	// bleh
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

	if(infoMode==3&&navGo==1&&infoSub.alphaBlend==255)link1.visible = true;
//	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link2.visible = true;
//	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link3.visible = true;

	if(infoSub.alphaBlend==0)return;
	menuBack.backgroundImage = infoSub.backgroundImage;
	
}


