/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	Alienware || download version
*/


function introStart()
{
	toggleShutter();
	theme.savePreference("coolAnim", "true");
	view.timerInterval = 0;

}


var shutterStatus = false;

function toggleShutter()
{
	if(shutterStatus)
	{
		shutterSub.backgroundImage = "m_anim_shutter_close.gif";
		shutterStatic.visible = true;
		mainBackGroup1.visible = false;
		shutterStatus = !shutterStatus;
		checkSoundPref('outro.wav');
		btnShutter.upToolTip = locOpenShutter.toolTip
	}
	else
	{
		shutterSub.backgroundImage = "m_anim_shutter_open.gif";
		shutterStatic.visible = false;
		mainBackGroup1.visible = true;
		shutterStatus = !shutterStatus;
		checkSoundPref('intro.wav');
		btnShutter.upToolTip = locCloseShutter.toolTip
	}
}

function toggleCoolantChamberAnim()
{
	if("true"==theme.loadPreference("coolAnim"))
	{
		theme.savePreference("coolAnim", "false");
		mainAnimCoolantChamber.alphaBlendTo(0,500);
		animTrigger.down = false;
	}
	else
	{
		theme.savePreference("coolAnim", "true");
		mainAnimCoolantChamber.alphaBlendTo(255,500);
		animTrigger.down = true;
	}
	
}

function onEndGasChamberAlpha()
{
	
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
				timeColon.alphaBlendTo(0,500);
				mainAnimCoolantChamber.alphaBlendTo(0,500);
				break;
			case 3: 	//playing
				timeColon.alphaBlendTo(255,500);
				if(!(player.currentMedia.ImageSourceWidth>0)&&"true"==theme.loadPreference("coolAnim"))
				{
					animTriggerGroup.visible = true;
					mainAnimCoolantChamber.alphaBlendTo(255,500);
					
				}
				else
				{
					mainAnimCoolantChamber.alphaBlendTo(0,500);
					animTriggerGroup.visible = false;
				}
				break;
			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		timeColon.alphaBlendTo(0,500);
		theme.savePreference("coolAnim", "true");
		mainAnimCoolantChamber.alphaBlendTo(0,500);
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

	var dir = ""
	if( seekStatus )
    {
        seconds = player.currentMedia.duration - seconds;
		dir = "_r"
    }

    seconds = seconds - seconds % 1;

	time4img = ( seconds % 10 );

    seconds = seconds - ( seconds % 10);

	time3img = ( ( seconds % 60 ) / 10 );

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;

	time2img = ( seconds % 10 );

    seconds = seconds - ( seconds % 10 );

	time1img = ( seconds / 10 );

	time4.image = "time4_" + time4img + dir + ".gif";
	time3.image = "time3_" + time3img + dir + ".gif";
	time2.image = "time2_" + time2img + dir + ".gif";
	time1.image = "time1_" + time1img + dir + ".gif";

}

function SetTimeShowState()
{

    seekStatus = !seekStatus;

    if( !seekStatus )
    {
        //timeDash.visible = false;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeElapsed.toolTip;
    }
    else
    {
        //timeDash.visible = true;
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
		btnShuffle.image = "pl_shuff_on_no.png";
		btnShuffle.hoverImage = "pl_shuff_on_hov.png";
		btnShuffle.downImage = "pl_shuff_on_do.png";
		btnShuffle.upToolTip = plShuffOff.toolTip
	}else{
		btnShuffle.image = "pl_shuff_no.png";
		btnShuffle.hoverImage = "pl_shuff_hov.png";
		btnShuffle.downImage = "pl_shuff_do.png";
		btnShuffle.upToolTip = plShuffOn.toolTip
	}

	if(player.settings.getMode('loop'))
	{
		btnRepeat.image = "pl_rep_on_no.png";
		btnRepeat.hoverImage = "pl_rep_on_hov.png";
		btnRepeat.downImage = "pl_rep_on_do.png";
		btnRepeat.upToolTip = plRepeatOff.toolTip
	}else{
		btnRepeat.image = "pl_rep_no.png";
		btnRepeat.hoverImage = "pl_rep_hov.png";
		btnRepeat.downImage = "pl_rep_do.png";
		btnRepeat.upToolTip = plRepeatOn.toolTip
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


/*
	playlist window load & exit
*/

function onLoadPl()
{
	theme.savePreference( 'plViewer', "true" );

	playlist1.backgroundColor = "#000000";
	playlist1.foregroundcolor = "#ffffff";
	playlist1.itemPlayingColor = "#ffffff"
	playlist1.itemPlayingBackgroundColor = "#1da0fe"
	playlist1.disabledItemColor = "#666666"

	autoSizeView('plWidth','plHeight');

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

	if(player.settings.getMode('shuffle'))
	{
		btnShuffle.image = "pl_shuff_on_no.png";
		btnShuffle.hoverImage = "pl_shuff_on_hov.png";
		btnShuffle.downImage = "pl_shuff_on_do.png";
		btnShuffle.upToolTip = plShuffOff.toolTip
	}

	if(player.settings.getMode('loop'))
	{
		btnRepeat.image = "pl_rep_on_no.png";
		btnRepeat.hoverImage = "pl_rep_on_hov.png";
		btnRepeat.downImage = "pl_rep_on_do.png";
		btnRepeat.upToolTip = plRepeatOff.toolTip;
	}
}

function onClosePl()
{
	saveViewSize('plWidth','plHeight');
}

function toggleShuffle()
{
	if(player.settings.getMode('shuffle'))
	{
		player.settings.setMode('shuffle', false)
		btnShuffle.image = "pl_shuff_no.png";
		btnShuffle.hoverImage = "pl_shuff_hov.png";
		btnShuffle.downImage = "pl_shuff_do.png";
		btnShuffle.upToolTip = plShuffOn.toolTip;
	}
	else
	{
		player.settings.setMode('shuffle', true)
		btnShuffle.image = "pl_shuff_on_no.png";
		btnShuffle.hoverImage = "pl_shuff_on_hov.png";
		btnShuffle.downImage = "pl_shuff_on_do.png";
		btnShuffle.upToolTip = plShuffOff.toolTip
	}
}

function toggleRepeat()
{
	if(player.settings.getMode('loop'))
	{
		player.settings.setMode('loop', false)
		btnRepeat.image = "pl_rep_no.png";
		btnRepeat.hoverImage = "pl_rep_hov.png";
		btnRepeat.downImage = "pl_rep_do.png";
		btnRepeat.upToolTip = plRepeatOn.toolTip
	}
	else
	{
		player.settings.setMode('loop', true)
		btnRepeat.image = "pl_rep_on_no.png";
		btnRepeat.hoverImage = "pl_rep_on_hov.png";
		btnRepeat.downImage = "pl_rep_on_do.png";
		btnRepeat.upToolTip = plRepeatOff.toolTip
	}
}

function onPlResize()
{
	plLeftTile.height = (view.height / 2) + 30;
	plRightTile.height = (view.height / 2) + 30;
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
	else
	{
		btnSrs.upToolTip = eqSrsOff.toolTip;
		btnSrs.image = "eq_srs_on_no.png";
		btnSrs.hoverImage = "eq_srs_on_hov.png";
		btnSrs.downImage = "eq_srs_on_do.png";
	}
	
	if("false"==theme.loadPreference("soundFX")){
		btnSoundFx.image = "eq_fx_on_no.png";
		btnSoundFx.hoverImage = "eq_fx_on_hov.png";
		btnSoundFx.downImage = "eq_fx_on_do.png";
		btnSoundFx.upToolTip = eqFxOn.toolTip
	}
	
	if(eq.crossFade)
	{
		eq.crossFadeWindow=7000;
		btnXfade.image = "eq_xfade_on_no.png";
		btnXfade.hoverImage = "eq_xfade_on_hov.png";
		btnXfade.downImage = "eq_xfade_on_do.png";
		btnXfade.upToolTip = eqXfadeOff.toolTip
	}
}

function toggleXfade()
{
	eq.crossFade = !eq.crossFade;
	
	if(eq.crossFade)
	{
		eq.crossFadeWindow=7000;
		btnXfade.image = "eq_xfade_on_no.png";
		btnXfade.hoverImage = "eq_xfade_on_hov.png";
		btnXfade.downImage = "eq_xfade_on_do.png";
		btnXfade.upToolTip = eqXfadeOff.toolTip
	}
	else
	{
		btnXfade.image = "eq_xfade_no.png";
		btnXfade.hoverImage = "eq_xfade_hov.png";
		btnXfade.downImage = "eq_xfade_do.png";
		btnXfade.upToolTip = eqXfadeOn.toolTip
	}
}

function updateBalToolTip(){
	balance.toolTip = "";
	balance.toolTip += player.settings.balance;
}

function toggleSkinFx(){
	if("true"==theme.loadPreference("soundFX")){
		theme.savePreference("soundFX", "false");
		btnSoundFx.image = "eq_fx_on_no.png";
		btnSoundFx.hoverImage = "eq_fx_on_hov.png";
		btnSoundFx.downImage = "eq_fx_on_do.png";
		btnSoundFx.upToolTip = eqFxOn.toolTip;
	}else{
		theme.savePreference("soundFX", "true");
		btnSoundFx.image = "eq_fx_no.png";
		btnSoundFx.hoverImage = "eq_fx_hov.png";
		btnSoundFx.downImage = "eq_fx_do.png";
		btnSoundFx.upToolTip = eqFxOff.toolTip
		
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
		btnSrs.upToolTip = eqSrsOff.toolTip
		btnSrs.image = "eq_srs_on_no.png";
		btnSrs.hoverImage = "eq_srs_on_hov.png";
		btnSrs.downImage = "eq_srs_on_do.png";
	}
	else
	{
		speakerText.alphaBlendTo(100,300);
		btnLabelTruBass.alphaBlendTo(100,300);
		btnLabelWowEffect.alphaBlendTo(100,300);
		truBass.visible = wowEffect.visible = false;
		btnSrs.upToolTip = eqSrsOn.toolTip;
		btnSrs.image = "eq_srs_no.png";
		btnSrs.hoverImage = "eq_srs_hov.png";
		btnSrs.downImage = "eq_srs_do.png";
	}
}


function onEqResize()
{
	eqLeftTile.height = (view.height / 2) + 30;
	eqRightTile.height = (view.height / 2) + 30;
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

function onVisResize()
{
	visLeftTile.height = (view.height / 2) + 30;
	visRightTile.height = (view.height / 2) + 30;
}

/*
	video load & exit
*/

function onLoadVid(){
	theme.savePreference( 'vidViewer', "true" );

	var prefStatus = theme.loadPreference( 'drawerStatus' )
	
	if( prefStatus != '--' )
	{
		drawerStatus = ( prefStatus.toLowerCase() == 'true') ? false : true;
	}
	else
	{
		drawerStatus = true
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

	view.width = viewWidth + 60;
	view.height = viewHeight + 175;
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
		view.width = 297;
		view.height = 316;
		
	}

}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-114,speed);
		
		vidDrawerFrame.visible = true;
		btnVidDrawer.down = true;
		btnVidDrawer.downImage = "vid_drawer_do1.png";
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-228,speed);
		
		btnVidDrawer.downImage = "vid_drawer_do.png";
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}

function onVidResize()
{
	vidLeftTile.height = (view.height / 2) - 20;
	vidRightTile.height = (view.height / 2) - 20;
}

/*
	info mode
*/

function onLoadInfo()
{
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;
}

function onInfoResize()
{
	infoLeftTile.height = (view.height / 2) + 30;
	infoRightTile.height = (view.height / 2) + 30;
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
			
			break;
		case 1:
			infoMode = 1;	// info
			navGo = 1;
			navLimit = 2;
			infoNavNext();
			break;
		case 2:
			infoMode = 2;	// web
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

	if(infoMode==1&&navGo==2&&infoSub.alphaBlend==255)infoNavSub2.visible = false;
	if(infoMode==1&&navGo==1&&infoSub.alphaBlend==255)infoNavSub2.visible = true;
//	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link3.visible = true;

	if(infoSub.alphaBlend==0)return;
	menuBack.backgroundImage = infoSub.backgroundImage;
	
}


