/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	Batman Begins
*/


var frameCount = 0;
var introStatus = 0;
var shutterStatus = false;
var soundStatus = false;
var playStatus = false;


var frameLoop = 0;
var shutterCount = 0;
var buttonCount = 0;


function onViewTimer()
{
	if(!introStatus)
	{

		if(frameCount==154||player.playState==3||player.openState==12)
		{
			mainBack.backgroundImage ="main_back.png";
			mainRuntime.visible = true;
			view.timerInterval = 50;
			introStatus = !introStatus;
			mainBackGroup1.visible = mainBackGroup2.visible = true;
			frameCount = 154;
			
			return;
		}
		
		if(!soundStatus)
		{
			soundStatus = !soundStatus;
			checkSoundPref('wings.wav');
		}
		
		
		frameCount++
		mainBack.backgroundImage = "png8/intro_f" + frameCount + ".png";
		view.timerInterval = 50;

		if(frameCount==42)
		{
			checkSoundPref('whoosh.wav');
		}
		else if(frameCount==61)
		{
			view.timerInterval = 100;
		}
		else if(frameCount==79)
		{
			checkSoundPref('whoosh.wav');
		}
		else if(frameCount==69)
		{
			view.timerInterval = 100;
		}
		else if(frameCount==105)
		{
			checkSoundPref('intro2.wav');
		}
		else if(frameCount==127)
		{
			checkSoundPref('boom.wav');
		}
	}
	else
	{
		if(!playStatus)
		{
			onChangeMainPlayerState();
			playStatus = !playStatus;
		}

		if("loop"==theme.loadPreference('runtime'))
		{
		
			
			if("end"==theme.loadPreference('runtimeEnd')&&frameLoop >= 30)
			{
				frameLoop++
				mainRuntime.backgroundImage = "runtime/loop_f" + frameLoop + ".png";
				
				if(frameLoop==45){
					mainRuntime.backgroundImage = "runtime/loop_f45.png";
					frameLoop = 0;
					theme.savePreference('runtime','idle');
					theme.savePreference('runtimeEnd','idle');
					btnRadar.enabled = true;
				}
				return;
			}
			else if(frameLoop==30)
			{
				frameLoop = 0;
			}
			
			frameLoop++
			mainRuntime.backgroundImage = "runtime/loop_f" + frameLoop + ".png";
			//view.timerInterval = 50;
			
			
		}
		else if("start"==theme.loadPreference('runtime'))
		{
			frameLoop++
			mainRuntime.backgroundImage = "runtime/start_f" + frameLoop + ".png";
			
			if(frameLoop==15)
			{
				frameLoop = 0;
				theme.savePreference('runtime','loop');
				btnRadar.enabled = true;
			}
		}
		
		// shutter calls
		if("true"==theme.loadPreference('shutter'))
		{
			view.timerInterval = 50;
			shutterCount++
			mainBack.backgroundImage = "shutter/shutter_f" + shutterCount + ".png";
			
			if(shutterCount==10)
			{
				checkSoundPref('boom.wav');
			}
			else if(shutterCount==30)
			{
				checkSoundPref('intro2.wav');
			}
			else if(shutterCount==75)
			{
				theme.savePreference('shutter','idle');
				mainBackGroup3.visible = true;
				mainBackGroup2.visible = true;
			}
		}
		else if("false"==theme.loadPreference('shutter'))
		{
			shutterCount--
			mainBack.backgroundImage = "shutter/shutter_f" + shutterCount + ".png";
			
			if(shutterCount==55)
			{
				checkSoundPref('intro2.wav');
			}
			else if(shutterCount==30)
			{
				checkSoundPref('boom.wav');
			}
			else if(shutterCount==1)
			{
				mainBack.backgroundImage = "main_back.png";
				mainBackGroup1.visible = true;
				mainBackGroup2.visible = true;
				mainRuntime.visible = true;
				theme.savePreference('shutter','idle');
				onChangeMainPlayerState();
			}
		}
		
		buttonCount++
		if(buttonCount==10)buttonCount = 1;
		
		if("btnInfo"==theme.loadPreference('button'))
		{
			btnInfo.image = "hover/info_f0" + buttonCount + ".png";
		}
		else if("btnEq"==theme.loadPreference('button'))
		{
			btnEq.image = "hover/eq_f0" + buttonCount + ".png";
		}
		else if("btnPl"==theme.loadPreference('button'))
		{
			btnPl.image = "hover/pl_f0" + buttonCount + ".png";
		}
		else if("btnOpen"==theme.loadPreference('button'))
		{
			btnOpen.image = "hover/open_f0" + buttonCount + ".png";
		}
		else if("btnVis"==theme.loadPreference('button'))
		{
			btnVis.image = "hover/vis_f0" + buttonCount + ".png";
		}
		else if("btnMin"==theme.loadPreference('button'))
		{
			btnMin.image = "hover/min_f0" + buttonCount + ".png";
		}
		else if("btnClose"==theme.loadPreference('button'))
		{
			btnClose.image = "hover/close_f0" + buttonCount + ".png";
		}
		else if("btnFull"==theme.loadPreference('button'))
		{
			btnFull.image = "hover/full_f0" + buttonCount + ".png";
		}
		else if("btnShutter"==theme.loadPreference('button'))
		{
			btnShutter.image = "hover/shutter_f0" + buttonCount + ".png";
		}
		else if("btnRadar"==theme.loadPreference('button'))
		{
			btnRadar.image = "hover/radar_f0" + buttonCount + ".png";
		}
		else if("btnMute"==theme.loadPreference('button'))
		{
			btnMute.image = "hover/mute_f0" + buttonCount + ".png";
		}
		else if("btnLogo"==theme.loadPreference('button'))
		{
			btnLogo.image = "hover/logo_f0" + buttonCount + ".png";
		}
		
	}
}

function onButtonHover( id )
{
	theme.savePreference('button', id );
	
}

function onButtonOut( id, image )
{
	theme.savePreference('button','idle');
	eval( id + ".image = 'm_" + image + "_no.png'" );
}

function toggleRadar()
{
	btnRadar.enabled = false;
	if('idle'==theme.loadPreference('runtime'))
	{
		theme.savePreference('runtime','start');
		btnRadar.down = false;
		btnRadar.downImage = "m_radar_do.png";
		theme.savePreference('button','idle');
		btnRadar.image = "m_radar_no.png";
	}
	else
	{
		theme.savePreference('runtime','loop');
		theme.savePreference('runtimeEnd','end');
		btnRadar.down = true;
		btnRadar.downImage = "m_radar_on.png";
		theme.savePreference('button','idle');
		
	}
}

function closeShutter()
{
	theme.savePreference('shutter','true');
	mainBackGroup1.visible = false;
	mainBackGroup2.visible = false;
	mainRuntime.visible = false;

}

function openShutter()
{
	theme.savePreference('shutter','false');
	mainBackGroup3.visible = false;
	mainBackGroup2.visible = false;
}

function mute()
{
	if(player.settings.mute)
	{
		player.settings.mute = !player.settings.mute;
		btnMute.down = false;
		btnMute.downImage = "m_mute_do.png";
	}
	else
	{
		player.settings.mute = !player.settings.mute;
		btnMute.down = true;
		btnMute.downImage = "m_mute_on.png";
	}
}

// skin stuff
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

	// meta window...
	if ("true"==theme.loadPreference("metaViewer"))
	{
		theme.openView( 'metaView' );
	}

	theme.openView('mainView');

}

function onCloseSkin()
{
	theme.savePreference("exitView", "false");
	theme.savePreference('button','idle');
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
		
		// meta window...
		if("true"==theme.loadPreference("remoteCallMeta"))
		{
			toggleView('metaView','metaViewer')
			theme.savePreference("remoteCallMeta", "false");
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

	setTimeStatus();

	//onChangeMainPlayerState();
	updateMetadata('status');

	theme.savePreference("runtime", "loop");
	theme.savePreference('runtimeEnd','idle');
	theme.savePreference('shutter','idle');
	
}

function onCloseMain() {
	theme.savePreference("exitView", "true");
//	theme.savePreference('seekStatus',seekStatus);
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
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = time5.upToolTip = time6.upToolTip = timeElapsed.toolTip;
		
    }
    else
    {
        timeDash.visible = true;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = time5.upToolTip = time6.upToolTip = timeRemaining.toolTip;
    }

	seconds = seek.value;

	drawSeekDigits( seconds );
}


function onChangeMainPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
					if(mainBackGroup1.visible)
					{
						mainRuntime.alphaBlendTo(0,500);
					}
					btnRew.enabled = true;
					btnFfw.enabled = true;
				break;
			case 3: 	//playing
					mainRuntime.alphaBlendTo(255,500);
					btnRew.enabled = true;
					btnFfw.enabled = true;
				break;
			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		if(mainBackGroup1.visible)
		{
			mainRuntime.alphaBlendTo(0,500);
		}
		btnRew.enabled = false;
		btnFfw.enabled = false;
		
	}

	
}


/*
	other view methods
*/

function onFastFwd()
{
	if(player.openState!=13) return;
	
	if(player.controls.currentPosition < player.currentMedia.duration)
	{
		player.controls.currentPosition+=10;
	}else{
		player.controls.currentPosition = player.currentMedia.duration;
	}
}

function onRewind()
{
	if(player.controls.currentPosition > 10)
	{
		player.controls.currentPosition-=10;
	}else{
		player.controls.currentPosition = 0;
	}
}

function onVolInc()
{
	if(player.settings.volume < 96)
	{
		player.settings.volume+=10;
		btnVolDown.enabled = true;
	}else{
		player.settings.volume = 100;
		btnVolUp.enabled = false;
	}

	player.settings.mute = false;
	//volume.toolTip = locVol.toolTip;
}

function onVolDec()
{
	if(player.settings.volume > 4)
	{
		player.settings.volume-=10;
		btnVolUp.enabled = true;
	}else{
		player.settings.volume = 0;
		btnVolDown.enabled = false;
	}
	
	player.settings.mute = false;
	
	//volume.toolTip = locVol.toolTip;
}

// sound preferences
function loadSoundPref()
{
	var val = theme.loadPreference('soundFX');
	if(val=='--')
	{
		theme.savePreference("soundFX", "true");
	}
}

function checkSoundPref(type){
	if("true"==theme.loadPreference("soundFX")){
		theme.playSound( type );
	}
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
    time1.left = - ( ( seconds % 60 ) / 10 ) * frame;		//  ( ( seconds % 60 ) / 10 )	// skips to 60 minute format

    seconds = seconds - ( seconds % 60 );					// skips to hourly format.. 
    seconds = seconds / 60;
    time6.left = -( seconds % 10 ) * frame;
/* 
    seconds = seconds - ( seconds % 10 );
    time5.left = -( seconds / 10 ) * frame;
*/

}


function SetTimeShowState()
{

    if('true'==theme.loadPreference('seekStatus'))
    {
        timeDash.visible = false;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = time5.upToolTip = time6.upToolTip = timeElapsed.toolTip;
		theme.savePreference('seekStatus','false');
		
    }
    else
    {
        timeDash.visible = true;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = time5.upToolTip = time6.upToolTip = timeRemaining.toolTip;
		theme.savePreference('seekStatus','true');
		
    }

	seconds = seek.value;

	drawSeekDigits( seconds );
	
}


// reworked metadata
function updateMetadata(type)
{
	try
	{
		if("status"==type){
			if(player.openState!=13)
			{
				metadata.value = "";
				metadata.scrolling = false;
				
				if(!player.currentPlaylist.count==0)
				{
					updateMetadata('playlist');
				}
				return;
			}
			
			if(player.currentPlaylist.count==0) return;
	
			var playlist = player.currentPlaylist.Name;
			var author = player.currentMedia.getItemInfo("author");
			var name = player.currentmedia.name;
			var status = player.status;
			
			metaString = status;

			if(author != "")
			{
				metaString+=" - " + author;
			}
			
			metaString +=" - " + name + " / " + playlist;
			//metaString = status + " - " + author + " - " + name + " / " + playlist;
			
			metadata.value = metaString;
			
			metadata.scrolling = (metadata.textWidth>metadata.width);
	
		}
		else if("playlist"==type)
		{
			if(player.currentPlaylist.count==0) return;
	
			var playlist = player.currentPlaylist.Name;
			var author = player.currentMedia.getItemInfo("author");
			var name = player.currentmedia.name;
			var status = player.status;

			metaString = "";
			if(author != "")
			{
				metaString+=author + " - ";
			}
			
			metaString += name + " / " + playlist;
			
			metadata.value = metaString;

			metadata.scrolling = false;
			return;
		}
	}
	catch (err)
	{
		// do nothing...
		return;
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

	//time.value = seekString;

}


function updateSeekToolTip2()
{
	if(player.openState!=13) return;

	var seekHours = Math.floor((seek2.value / 3600));
	if (seekHours < 10) seekHours = "0" + seekHours;

	var seekMinutes = Math.floor((seek2.value - (seekHours*3600))/60);
	if (seekMinutes < 10) seekMinutes = "0" + seekMinutes;

	var seekSeconds = Math.floor((seek2.value - (seekMinutes*60) - (seekHours*3600)));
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

	seek2.toolTip = seekString;
	seek2.toolTip += " / ";
	seek2.toolTip += player.currentMedia.DurationString;

	//time.value = seekString;

}

function fixSeek()
{
	if(player.controls.currentPosition==0)
	{
		screenTrackTime.value = "00:00";
	}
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

	formatPlColors();

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	//playlist1.setColumnResizeMode( index++, "Fixed" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

	var index = 0;

	playlist2.setColumnResizeMode( index++, "Fixed" );
    playlist2.setColumnResizeMode( index++, "Stretches" );
    playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist2.setColumnResizeMode( index++, "AutosizeHeader" );

	//theme.savePreference('albumArt','true');
	theme.savePreference('loadList','false');
	theme.savePreference('searchPl','false');

	autoSizeView('plWidth','plHeight');
	
	if(view.height >= 500) view.height = 500; // fix a lisbox issue.. 
	
	fillListBox();

	resizeListBox();

//	updateAlbumArt();
//	btnAlbumArt.down = true;
}

function onClosePl()
{
	saveViewSize('plWidth','plHeight');
}

function formatPlColors()
{

	var plForeground = "#F59D05";
	var plBackground = "#07070A";
	var plItemPlaying = "#000000";
	var plItemPlayingBackground = "#F59D05";
	var plItemSelect = "#A0A0A0";
	var plItemSelectBackground = "#2E2E2E";
	var plItemSelectFocus = "#A0A0A0";
	var plItemSelectFocusBackground = "#232323";
	var plDisabled = "#666666";

	playlist1.backgroundColor = plBackground;
	playlist1.foregroundcolor = plForeground;
	playlist1.itemPlayingColor = plItemPlaying;
	playlist1.itemPlayingBackgroundColor = plItemPlayingBackground;
	playlist1.disabledItemColor = plDisabled;
	playlist1.itemSelectedBackgroundColor = plItemSelectBackground;
	playlist1.itemSelectedColor = plItemSelect;
	playlist1.itemSelectedBackgroundFocusLostColor = plItemSelectFocusBackground;
	playlist1.itemSelectedFocusLostColor = plItemSelectFocus;

	// format playlist2 same as playlist1
	playlist2.backgroundColor = plBackground;
	playlist2.foregroundcolor = plForeground;
	playlist2.itemPlayingColor = plItemPlaying;
	playlist2.itemPlayingBackgroundColor = plItemPlayingBackground;
	playlist2.disabledItemColor = plDisabled;
	playlist2.itemSelectedBackgroundColor = plItemSelectBackground;
	playlist2.itemSelectedColor = plItemSelect;
	playlist2.itemSelectedBackgroundFocusLostColor = plItemSelectFocusBackground;
	playlist2.itemSelectedFocusLostColor = plItemSelectFocus;

}

function updateAlbumArt()
{

	if('true'==theme.loadPreference('albumArt'))
	{
		//plAlbumArt.visible = true;
		plAlbumArt.backgroundImage = "";
		plAlbumArt.backgroundImage = "WMPImage_AlbumArtLarge";
		btnAlbumArt.down = true;
	}
	else
	{
		plAlbumArt.visible = false;
	}

}

function toggleAlbumArt()
{
	if('true'==theme.loadPreference('albumArt'))
	{
		// refresh the album art...
		
		theme.savePreference('albumArt','false');
		plAlbumArt.visible = false;
		btnAlbumArt.down = false;
		
		theme.savePreference('albumArtOff','true');
	}
	else
	{
		theme.savePreference('albumArt','true');
		plAlbumArt.visible = true;
		btnAlbumArt.down = true;

		updateAlbumArt();
		
		theme.savePreference('albumArtOn','true');
	}
}

function fillListBox()
{
	try
	{
		// clear the listbox...
		plListBox1.deleteAll()
	
		// add intial items...
		plListBox1.appendItem("Now Playing")
	
		var playlistCollection = player.playlistCollection;
		var playlistArray = playlistCollection.getAll();
		var playlistCount = playlistArray.count;
	
		var cdromCollection = player.cdromCollection;
		var cdCount = cdromCollection.Count;
	
		for (var i = 0; i < cdCount; i++)
		{
			var cdPlaylists = new Array();
			plListBox1.appendItem ("Drive " + cdromCollection.item(i).driveSpecifier + " " + cdromCollection.item(i).Playlist.Name);
		}
	
		// clear the picture items...
		for (var i = 0; i < playlistCount; i++)
		{
			plListBox1.appendItem(playlistArray.item(i).getItemInfo("Title"));

			if(playlistArray.item(i).getItemInfo("Title")=="All Pictures")
			{
				plListBox1.deleteItem(i + cdCount + 1);
				
			}
			else if(playlistArray.item(i).getItemInfo("Title")=="Pictures rated 4 or 5 stars")
			{
				
				plListBox1.deleteItem(i + cdCount );
			}
			else if(playlistArray.item(i).getItemInfo("Title")=="Pictures taken in the last month")
			{
				
				plListBox1.deleteItem(i + cdCount - 1);
			}
		}
		
		// clear a small little bug..
		theme.savePreference('loadList','true')
		// set selected item by default...
		plListBox1.selectedItem = 0;
	}
	catch(err)
	{
		// handle this... 
		resizeListBox();
	}
	
}

// keep the listbox size constant... 
function resizeListBox()
{

//	plListBoxSub.height = view.height-107
	var subSize = plListBoxSub.height;
	var listSize = plListBox1.itemCount;
	var listSelectSize = 14;

	listSize = (listSize * listSelectSize) + 1;

	if(listSize < subSize)
	{
		plListBox1.height = listSize
		
	}
	else
	{
		plListBox1.height = subSize;
	}
	
}

// handle pl changes internally...
function onPlStateChange()
{
	var lbItem = plListBox1.getItem(plListBox1.selectedItem);

//	var lbCurrentItem;

	if (lbItem == "Now Playing" && player.openState==13)
	{
	//	lbCurrentItem = player.currentPlaylist
		
		playlist1.playlist = player.currentPlaylist;
	}
}

//////////////////////////////////////////////
function getSelPlaylist()
{
	// just to get vs out of my case...
	if('false'==theme.loadPreference('loadList'))
	{
		return;
	}

	theme.savePreference('searchPl','false');
	theme.savePreference('selectAudioCd','false');

	var lbItem = plListBox1.getItem(plListBox1.selectedItem);

	var lbCurrentItem;

//	var currentList = theme.loadPreference('nList');

	if (lbItem == "Now Playing")
	{
		// no need to check for open file... that's handled internally now
		lbCurrentItem = player.currentPlaylist;
	}
	else if (lbItem == "All Music")
	{
		lbCurrentItem = player.mediaCollection.getByAttribute("MediaType", "audio");
	}
	else if (lbItem == "All Video")
	{
		lbCurrentItem = player.mediaCollection.getByAttribute("MediaType", "video");
	}
	else if (lbItem.indexOf ("Drive ") != -1)
	{
		var driveSpecifier = lbItem.substr(6, 2);
		var cdromCollection = player.cdromCollection;

		for (var i = 0; i < cdromCollection.Count; i++)
		{
			if (driveSpecifier == cdromCollection.item(i).driveSpecifier)
			{
				lbCurrentItem = cdromCollection.item(i).playlist;
				theme.savePreference('selectAudioCd','true');
			}
		}
	}
	else
	{
		var newPlaylist = player.playlistCollection.getByName(lbItem);
		if (newPlaylist.count > 0)
		{
			lbCurrentItem = newPlaylist.item(0);
		}
	}

	playlist1.playlist = lbCurrentItem;

}

function playSelPlaylist()
{
	currentList = player.currentPlaylist.Name
	selectList = plListBox1.getItem(plListBox1.selectedItem)
	
	if(selectList == "Now Playing")
	{
		player.controls.play();
	//	theme.savePreference('nList', player.currentPlaylist.Name );
		return;
	}

	if( currentList != selectList )
	{
		player.currentPlaylist = playlist1.playlist;
		player.currentPlaylist.Name = selectList;
	}

//	theme.savePreference('nList', selectList );	// remember the selected playlist...

	player.controls.play();
	plListBox1.selectedItem = 0;

//	updatePlInfo();
}

function onCdRomChange()
{
	try
	{
		fillListBox();
		fillCopyListBox();
	}
	catch(err)
	{
		// do nothing...
	}
}

function openMediaFile( media )
{
	if(media=='file')media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if(media)
	{
		theme.savePreference('searchPl','false');
/*
		if('true'==theme.loadPreference('loadList'))
		{
			theme.savePreference('nList', "Open File" );
		}
*/	
		player.URL = media;
 
		player.controls.play();

	}
}

function updatePlInfo(type)
{
	var plList
	
	if(type=='cd'&&playlist2.visible)
	{
		var plList = playlist2.playlist;
		var size = "CD Drive";

		if(plList.count==0)
		{
			plCopyInfoText.value = locNoItemCd.value;
			txtRipMusic.enabled = false;
			txtAbortRip.enabled = false;
		}
		else
		{
			plCopyInfoText.value = locReadyRipCd.value;
			txtRipMusic.enabled = true;
			txtAbortRip.enabled = true;
		}
	}
	else
	{
		var plList = playlist1.playlist;
		var size = calcPlSize();
		
		if("NaN" == size.substr(0,3)||'true'==theme.loadPreference('selectAudioCd'))
		{
			size = "CD Drive";
		}
	}

	var selectedIndex = plListBox1.selectedItem
	var currentList = "";
	
	if(playlist1.visible)
	{
		currentList = plListBox1.getItem(selectedIndex);
	}
	else
	{
		currentList = "CD Drive";
	}
	var count = plList.count;

	plCountText.value = size;
	plNameText.value = count + " Items in " + currentList;
}

function calcPlSize()
{
	var plList = playlist1.playlist;
	
	var size = 0;
	var fsize = "";
	
	for(i=0; i < plList.count; i++)
	{
		tsize = parseInt(plList.item(i).getItemInfo('FileSize'));
		size += tsize;
	}

	var gbyte = parseInt(size/1073741824)
	var gbyteRem = size%1073741824
	var mbyte = parseInt(gbyteRem/1048576)
	var mbyteRem = size%1048576
	var kbyte = parseInt(mbyteRem/1024)

	//t_cd.value = gbyte + "." + mbyte + "." + kbyte;

	if(gbyte > 0)
	{
		fsize = gbyte + "." + mbyte.toString().substr(0,2) + " GB";
	}
	else
	{
		fsize = mbyte + "." + kbyte.toString().substr(0,2) + " MB";
	}
	
	return fsize;
}

function searchMediaLb()
{
	if ( event.keyCode == 13 ) 
	{
		onMlSearch(plSearchEdit.value)
	}

	if(plSearchEdit.value=="" || plSearchEdit.value=="Search..." )
	{
		btnPlSearch.enabled = false;
	}
	else
	{
		btnPlSearch.enabled = true;
	}
}

function searchOnFocus()
{
	if(plSearchEdit.value=="Search...")
	{
		plSearchEdit.value = "";
	}
}

function searchOnBlur()
{
	if(plSearchEdit.value=="")
	{
		plSearchEdit.value = "Search...";
	}
}

function onMlSearch( value )
{
	theme.savePreference('searchPl','true');
	
	if(value=="") return;
	
	var ml = player.mediaCollection.getAll();
	var newPl = player.newPlaylist("","");
	
	for( i=0; i < ml.count; i++)
	{
		iAuthor = ml.item(i).getItemInfoByAtom(player.mediaCollection.getMediaAtom('Author')).toUpperCase();
		iTitle = ml.item(i).getItemInfoByAtom(player.mediaCollection.getMediaAtom('Title')).toUpperCase();
		iAlbum = ml.item(i).getItemInfoByAtom(player.mediaCollection.getMediaAtom('WM/AlbumTitle')).toUpperCase();
		iArtist = ml.item(i).getItemInfoByAtom(player.mediaCollection.getMediaAtom('WM/AlbumArtist')).toUpperCase();
		iGenre = ml.item(i).getItemInfoByAtom(player.mediaCollection.getMediaAtom('WM/Genre')).toUpperCase();
		
		if( (iAuthor.indexOf(value.toUpperCase()) != -1) || (iTitle.indexOf(value.toUpperCase()) != -1) || (iAlbum.indexOf(value.toUpperCase()) != -1) || (iArtist.indexOf(value.toUpperCase()) != -1) || (iGenre.indexOf(value.toUpperCase()) != -1) )
		{
			newPl.appendItem( ml.item(i) );
		}
	}
	
	playlist1.playlist = newPl;
	
}

// cd audio copy...

var plCopyListStatus = false;

function loadCopyPlaylist()
{
	if(!plCopyListStatus)
	{
		playlist1.visible = false
		playlist2.visible = true;
		plListBox1.visible = false;
		plListBox2.visible = true;

		theme.savePreference('loadCopyList','false');		

		fillCopyListBox();
		
		plLibText.value = locPlRip.value
		
		plCopyListStatus = !plCopyListStatus;
		
		updatePlInfo('cd');
		
		
		if(view.width < 620)view.width = 620;
	}
	else
	{
		playlist1.visible = true
		playlist2.visible = false;
		plListBox1.visible = true;
		plListBox2.visible = false;
		
		plLibText.value = locPlMl.value
		
		updatePlInfo();
		
		onPlStateChange()

		plCopyListStatus = !plCopyListStatus;
		
	}
}

function fillCopyListBox()
{
	// clear the listbox...
	plListBox2.deleteAll()

	var cdromCollection = player.cdromCollection;

	for (var i = 0; i < cdromCollection.Count; i++)
	{
		var cdPlaylists = new Array();
		plListBox2.appendItem ("Drive " + cdromCollection.item(i).driveSpecifier + " " + cdromCollection.item(i).Playlist.Name);
	}

	// size the listbox...
	var subSize = plListBoxSub.height;
	var listSize = plListBox2.itemCount;
	var listSelectSize = 14;

	listSize = (listSize * listSelectSize);

	plListBox2.height = listSize;

	theme.savePreference('loadCopyList','true');

	plListBox2.selectedItem = 0;

}

function genCopyCdPlaylist()
{
	if('false'==theme.loadPreference('loadCopyList'))
	{
		return;
	}
	
	var lbItem = plListBox2.getItem(plListBox2.selectedItem);

	var driveSpecifier = lbItem.substr(6, 2);
	var cdromCollection = player.cdromCollection;

	if (lbItem.indexOf ("Drive ") != -1)
	{
		for (var i = 0; i < cdromCollection.Count; i++)
		{
			if (driveSpecifier == cdromCollection.item(i).driveSpecifier)
			{
				playlist2.playlist = cdromCollection.item(i).playlist;
			}
		}
	}
	
	updatePlInfo('cd');
}

function ripCD()
{
	playlist2.copy();
}

function abortCopy()
{
	playlist2.abortCopy();
}




/*
	EQ stuff
*/

function onLoadEq(){
	theme.savePreference( 'eqViewer', "true" );
	
	view.width = view.minWidth;

/*
	setSpeaker();
	
	setPresetText();
	*/
	if(eq.enhancedAudio)
	{
		setSrsOn()
	}
	else
	{
		setSrsOff('0')
	}
	
	

}

function updateBalToolTip(){
	balance.toolTip = "";
	balance.toolTip += player.settings.balance;
}

function toggleSpeaker(){
	if(eq.speakerSize==2){
		eq.speakerSize = -1;
	}
	eq.speakerSize++

	//eqSpeaker.value = 
}

function setSpeaker()
{
	var speaker = eq.speakerSize;
	eval("speakerText.image='speaker_" + speaker + ".png'");
}

function toggleSkinFx(){
	if("true"==theme.loadPreference("soundFX")){
		theme.savePreference("soundFX", "false");
	}else{
		theme.savePreference("soundFX", "true");
	}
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
		setSrsOff('0')
	}
}

function setSrsOn()
{
	eq.enhancedAudio = true;
//	SrsSpeaker.foregroundColor = "#1d427a";
//	speakerText.alphaBlendTo(255,300);
//	btnLabelTruBass.alphaBlendTo(255,300);
//	btnLabelWowEffect.alphaBlendTo(255,300);
//	truBass.alphaBlendTo(255,0);
//	wowEffect.alphaBlendTo(255,0);
	truBass.visible = wowEffect.visible = true;
//	btnLabelSRS.alphaBlendTo(255,300);
	btnSrs.down = true;
	wowEffect.cursor = "hand";
	truBass.cursor = "hand";
	
	srsText.foregroundColor = trubassText.foregroundColor = eqSpeaker.foregroundColor = wowEffectText.foregroundColor = "#F59D05";
}

function setSrsOff(speed)
{
	eq.enhancedAudio = false;
//	SrsSpeaker.foregroundColor = "#5B87B9";
//	speakerText.alphaBlendTo(100,speed);
//	btnLabelTruBass.alphaBlendTo(100,speed);
//	btnLabelWowEffect.alphaBlendTo(100,speed);
//	truBass.alphaBlendTo(100,speed);
//	wowEffect.alphaBlendTo(100,speed);
//	btnLabelSRS.alphaBlendTo(100,speed);
	truBass.visible = wowEffect.visible = false;
	btnSrs.down = false;
	wowEffect.cursor = "system";
	truBass.cursor = "system";
	
	srsText.foregroundColor = trubassText.foregroundColor = eqSpeaker.foregroundColor = wowEffectText.foregroundColor = "#7E5207";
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
//	setPresetText();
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
	var preset = eq.currentPreset;
	eval("presetText.image='eq_" + preset + ".png'" );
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
	
		visArtist.top = 0;
		visArtist.value = locNoPl.value;
		visAlbum.value = "";
		refreshRating();
		hideRating();
		return;
	}
	
		visArtist.top = 21;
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
	//visName.alphaBlendTo(255,200)

	var effectName = visEffects.currentEffectTitle;
	var presetName = visEffects.currentPresetTitle;
	
	visEffectName.value = effectName + " - " + presetName;
	
	//view.timerInterval = 6000;
}

function showVisEffectsText()
{
	visName.alphaBlendTo(255,200);
}

function hideVisEffectsText(){
	
	visName.alphaBlendTo(0,500);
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

//	updateMetadata2('status');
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

	view.width = viewWidth + 58;
	view.height = viewHeight + 57;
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
		view.width = 358;
		view.height = 239;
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
	// reserved...
}



// info settings
function onLoadInfo(){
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
			infoMode = 1;	// story
			navGo = 1;
			navLimit = 1;
			infoNavNext();

			break;
		case 2:
			infoMode = 2;	// screenshots
			navGo = 1;
			navLimit = 9;
			infoNavNext();
			//link1.visible = true;
			break;
		case 3:
			infoMode = 3;	// trailer
			navGo = 1;
			navLimit = 1;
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

	if(infoMode==3&&navGo==1&&infoSub.alphaBlend==255)link1.visible = true;
	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link2.visible = true;
//	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link3.visible = true;

	if(infoSub.alphaBlend==0)return;
	menuBack.backgroundImage = infoSub.backgroundImage;
	
}

