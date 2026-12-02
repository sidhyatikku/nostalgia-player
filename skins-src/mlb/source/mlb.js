
var visOn = false;
var vidSets = false;
var g_fExpectingSizeChange = false;
var g_fUserHasSized = false;

function onPlayStateChange(){
	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ? openVidWindow() : visChooserPre();

	if (player){
		switch (player.playState){
			case 1:		//stopped
				break;
			case 2:		//paused
				visButton.enabled = false;
				visButtons.moveTo(183,165,500);
				visNext.enabled = false;
				visPrev.enabled = false;

				break;
			case 6:		//buffering
				break;
			case 7:		//waiting

				break;
			case 8:		//media ended
				break;
			case 9:
				visButton.enabled = false;
				visDisabled();
				visOn = visOn;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		visButton.enabled = false;
		visDisabled();
		visOn = visOn;
	}
	updateMetadata();
	checkPlaylist();
}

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

	bitrater = player.currentmedia.getiteminfo("#bitrate").substring(0,player.currentmedia.getiteminfo("#bitrate").length-3);

	if (bitrater == "") {
		bitrater = player.currentmedia.getiteminfo("bitrate").substring(0,player.currentmedia.getiteminfo("bitrate").length-3);
	}

	bitrater += (bitrater) ? " kbps" : "0kbps";

	metadata.value += authorppl;
	metadata.value += player.currentmedia.name;
	metadata.scrolling = (metadata.textWidth>metadata.width);

	//metadataShadow.value = metadata.value;
}

function mainLoader(){
	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	loadPrefs();
	updateMetadata();

	onPlayStateChange();
	
	volume.value = player.settings.volume;
}

function shutDown(){
	savePrefs();
	mediacenter.effectType = visEffects.currentEffectType;
	mediacenter.effectPreset = visEffects.currentPreset;
}

function toggleEQ(){
	if("true"==theme.loadPreference("eqViewer")){
	    theme.savePreference("eqViewer", "false");
		theme.closeView( "eqView" );
		eqButton.upToolTip = "EQ Settings";
	}else{
		theme.openView( "eqView" );
		eqButton.upToolTip = "EQ Settings";
	}
}

function toggleVis(){
	if(!visOn){
		visEnabled();
		visOn = !visOn;
	}else{
		visDisabled();
		visOn = !visOn;
		}
	}

function visEnabled(){
	visEffects.visible = true;
	mainButtons.visible = false;
	mainButtonsVis.visible = true;
	visButtons.moveTo(183,130,500);
	visNext.enabled = true;
	visPrev.enabled = true;
	visButton.upToolTip = "Hide Vis Effects";
}

function visDisabled(){
	visEffects.visible = false;
	mainButtons.visible = true;
	mainButtonsVis.visible = false;
	visButtons.moveTo(183,165,500);
	visNext.enabled = false;
	visPrev.enabled = false;
	visButton.upToolTip = "Show Vis Effects";
}

function updateSeekToolTip(){
	progressMain.toolTip = "Seek - [";
	progressMain.toolTip += player.controls.currentPositionString;
	progressMain.toolTip += "]";
}

function updateVolToolTip(){
	volume.toolTip = "Volume - [";
	volume.toolTip += player.settings.volume;
	volume.toolTip += "%]";
}

function volUpDown(event){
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
	}

function seekUpDown(event){
	switch(event.keycode){
		case 39:
			if(player.controls.currentPosition < 900){
				player.controls.currentPosition+=10;
			}else{
				player.controls.currentPosition = 1000;
			}
			break;
		case 37:
			if(player.controls.currentPosition > 10){
				player.controls.currentPosition-=10;
			}else{
				player.controls.currentPosition = 0;
			}
			break;		
			}
	}


function openVidWindow() {
	theme.openview( 'videoView' );
	vidViewer = true;
	visButton.enabled = false;
	visDisabled();
	visOn = visOn;
	}

function visChooserPre(){
	visButton.enabled = true;
	if(visOn){
		visEnabled();
		visOn = visOn;
	}
}

function stopVideo(){
	if(player.currentMedia.ImageSourceWidth>0){
	player.controls.stop();
	}
	videoView.close();
}

function OnLoadVideo()
{
    SnapToVideo();
}

function AllowResizeVideo()
{
    mediacenter.videoStretchToFit=true;
    mediacenter.videoShrinkToFit=true; 
    return;
}

/*
function ZoomVideo()
{
    g_fUserHasSized = true;

    mediacenter.videoStretchToFit = false;
    mediacenter.videoShrinkToFit = false;

    if( mediacenter.videoZoom < 51 )
    {
        mediacenter.videoZoom = 100;
    }
    else if( mediacenter.videoZoom < 101 )
    {
        mediacenter.videoZoom = 200;
    }
    else
    {
        mediacenter.videoZoom = 50;
    }

    SnapToVideo();
    
}
*/

function SnapToVideo()
{
    if( (!g_fUserHasSized && mediacenter.videoStretchToFit) || !mediacenter.videoStretchToFit)
    {
        var zoom = mediacenter.videoStretchToFit ? 100 : mediacenter.videoZoom;
        var x = (player.currentMedia.imageSourceWidth * (zoom / 100.0));
        var y = (player.currentMedia.imageSourceHeight * (zoom / 100.0));

        g_fExpectingSizeChange = true;
        view.width = x + 82;
        view.height = y + 216;
        g_fExpectingSizeChange = false;
    }
    else
    {
        view.height= player.currentMedia.imageSourceHeight + 216;
        view.width= player.currentMedia.imageSourceWidth + 82;
    }

}

function OnCloseVideo(){
	theme.closeview('videoView');
}

function hideVideo(){
	videoWin.visible = false;

	Logo.visible = true;
    logotopright.visible = true;
    logoleft.visible = true;
    logobottomleft.visible = true;
    logobottom.visible = true;
    logobottomright.visible = true;
    logoright.visible = true;
    logotopleft.visible = true;
    logoTopTile.visible = true;
    logobg.visible = true;

	}

function showmeVid(){
	videoWin.visible = true;

	Logo.visible = false;
    logotopright.visible = false;
    logoleft.visible = false;
    logobottomleft.visible = false;
    logobottom.visible = false;
    logobottomright.visible = false;
    logoright.visible = false;
    logotopleft.visible = false;
    logoTopTile.visible = false;
    logobg.visible = false;

	}

function moveVidSettings() {
	if(!vidSets){
		settingsFrame.visible = true;
		vidSettings.moveTo(0,view.height-134,500);
		up.visible = true;
		down.visible = false;
		vidSets = !vidSets;
	}else{
		vidSettings.moveTo(0,view.height-275,500);
		up.visible = false;
		down.visible = true;
		vidSets = !vidSets;
		}
	}

function hideVidSettings() {
	vidSets = vidSets;
	settingsFrame.visible = vidSets;
	}

function onLoadPL(){
	theme.savePreference( 'plViewer', "true" );
    var dwScale = theme.loadPreference( "PlaylistWidth" );

    if( "--" != dwScale )
    {
        plView.width = dwScale;
    }
    dwScale = theme.loadpreference( "PlaylistHeight" );

    if( "--" != dwScale )
    {
        plView.height = dwScale;
    }

    plFrame.setColumnResizeMode( 0, "stretches" );
    plFrame.setColumnResizeMode( 1, "autosizedata" );
    plFrame.setColumnResizeMode( 2, "autosizedata" );
    plFrame.setColumnResizeMode( 3, "autosizedata" );
}

function onClosePL(){
    theme.savepreference( "PlaylistWidth", plView.width );
    theme.savepreference( "PlaylistHeight", plView.height );
}

function togglePL(){
	if("true"==theme.loadPreference("plViewer")){
	    theme.savePreference("plViewer", "false");
		theme.closeView( "plView" );
	}else{
		theme.openView( "plView" );
	}
}


function loadPrefs(){
	var _visOn = theme.loadPreference('visOn');

	if (_visOn != '--') {
		visOn = (_visOn.toLowerCase() == 'true') ? false : true;
	} else {
		visOn = true;
	}

    if ("true"==theme.loadPreference("eqViewer"))
    {
        theme.openView( 'eqView' );
    }

    if ("true"==theme.loadPreference("plViewer"))
    {
        theme.openView( 'plView' );
    }

	toggleVis();
}

function savePrefs() {
	theme.savePreference('visOn',visOn);
	}

function loadVidPrefs() {
	var _vidSets = theme.loadPreference('vidSets');

	if (_vidSets != '--') {
		vidSets = (_vidSets.toLowerCase() == 'true') ? false : true;
	} else {
		vidSets = false;
	}

	moveVidSettings();
}

function saveVidPrefs() {
	theme.savePreference('vidSets',vidSets);
	}


shutterStatus = false;

function toggleShutter(){
	if(!shutterStatus){
		introAnim.backgroundImage = "reverse_anim.gif";
		shutterStatus = !shutterStatus;
		visButton.enabled = false;
		visDisabled();
		visOn = visOn;
		shutterButton.upToolTip="Open Shutter";
		
		plEqTransport.visible = false;
		mainButtonsVis.visible = false;
		mainButtons.visible = false;
		mlbLogo.visible = false;

		}else{
		introAnim.backgroundImage = "reverse_anim_back.gif";
		shutterStatus = !shutterStatus;
		shutterButton.upToolTip="Close Shutter";

		plEqTransport.visible = true;
		mlbLogo.visible = true;

		if(player.controls.isAvailable("Stop") && visOn){
			visEnabled();
			visOn = visOn;
			mainButtonsVis.visible = true;
		}else{
			mainButtons.visible = true;
		}
		if(player.playstate==3){
			visButton.enabled = true;
		}
	}
}

function checkPlaylist(){
	if(player.currentPlaylist.count <= 0){
		playMe.visible = true;		
		}
	}