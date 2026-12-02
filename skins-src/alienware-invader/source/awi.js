/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	Alienware Invader
*/



var frameCount = 0;
var introStatus = 0;
var shutterStatus = false;

function toggleShutter()
{
	if(!introStatus)
	{
		if(frameCount==0&&"false"==theme.loadPreference("soundFX"))
		{
			frameCount = 362;
		}
		else if(frameCount==568||player.playState==3||player.openState==12)
		{
			mainBack.backgroundImage ="main_back.png";
			view.timerInterval = 0;
			introStatus = !introStatus;
			mainBackGroup1.visible = true;
			frameCount = 568;
			onChangeMainPlayerState();
			return;
		}
		
		frameCount++
		mainBack.backgroundImage = "png24/intro_anim_f" + frameCount + ".png";
		view.timerInterval = 50;
		
		if(frameCount==1)
		{
			checkSoundPref('alienskin_mix03_part01v2.wav')
		}
		else if(frameCount==107)	// good
		{
			checkSoundPref('alienskin_mix03_part02v2.wav')
		}
		else if(frameCount==160)
		{
			checkSoundPref('alienskin_mix03_part03v2.wav');
		}
		else if(frameCount==226)
		{
			checkSoundPref('alienskin_mix03_part04v2.wav');
		}
		else if(frameCount==299)
		{
			checkSoundPref('alienskin_mix03_part05v2.wav');
		}
		else if(frameCount==363)	// good
		{
			checkSoundPref('alienskin_mix03_part06v2.wav');
		}
		else if(frameCount==493)
		{
			checkSoundPref('alienskin_mix03_part07v2.wav');
		}
		
	}
	else
	{
		mainBackGroup1.visible = false;
		mainBackGroup2.visible = false;
		playbackAnim.visible = false;
		
		if(!shutterStatus)
		{
			frameCount--
			mainBack.backgroundImage = "png24/intro_anim_f" + frameCount + ".png";
			view.timerInterval = 50;
			if(frameCount==486)
			{
				view.timerInterval = 0;
				shutterStatus = !shutterStatus;
				mainBackGroup2.visible = true;
			}
		}
		else
		{
			frameCount++
			mainBack.backgroundImage = "png24/intro_anim_f" + frameCount + ".png";
			view.timerInterval = 50;
			if(frameCount==568)
			{
				mainBack.backgroundImage ="main_back.png";
				view.timerInterval = 0;
				shutterStatus = !shutterStatus;
				mainBackGroup1.visible = true;
				onChangeMainPlayerState();
			}
		}
	}
}

function checkforVid()
{

		if(player.playState==3||player.openState==12)
		{
			
			mainBack.backgroundImage ="main_back.png";
			view.timerInterval = 0;
			introStatus = !introStatus;
			mainBackGroup1.visible = true;
			frameCount = 568;
			onChangeMainPlayerState();
		}
		else
		{
			frameCount++
			mainBack.backgroundImage = "png24/intro_anim_f" + frameCount + ".png";
			view.timerInterval = 50;
			if(frameCount==568)
			{
				mainBack.backgroundImage ="main_back.png";
				view.timerInterval = 0;
				introStatus = !introStatus;
				mainBackGroup1.visible = true;
				onChangeMainPlayerState();
			}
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
	metadata stuff
*/

function onLoadMeta()
{
	theme.savePreference( 'metaViewer', "true" );
	updateMetadata('status');
	setTimeStatus2();
	
	autoSizeView('metaWidth','metaHeight');
}

function onCloseMeta()
{
	saveViewSize('metaWidth','metaHeight');
}

/*
	main mode startup & exit
*/

function onLoadMain(){

	volume.value = player.settings.volume;

	loadSoundPref();

	theme.savePreference("exitView", "false");

	setTimeStatus();

	onChangeMainPlayerState();
//	updateMetadata('status');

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


function setTimeStatus2()
{

	if('--'==theme.loadPreference('seekStatus'))
	{
		theme.savePreference('seekStatus','false');
	}
	
	if('false'==theme.loadPreference('seekStatus'))
    {
       // timeDash.visible = false;
		time21.upToolTip = time22.upToolTip = time23.upToolTip = time24.upToolTip = timeElapsed2.toolTip;
		
    }
    else
    {
       // timeDash.visible = true;
		time21.upToolTip = time22.upToolTip = time23.upToolTip = time24.upToolTip = timeRemaining2.toolTip;
    }

	seconds = seek2.value;

	drawSeekDigits2( seconds );
}


function onChangeMainPlayerState(){

	if (player){
		switch (player.playState){

			case 2:
				playbackAnim.visible = false;
				break;
			case 3: 	//playing
				if(mainBackGroup1.visible)
				{
					playbackAnim.visible = true;
				}
				else
				{
					playbackAnim.visible = false;
				}
				break;
			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop")) {
		//time.value = "00:00";
		playbackAnim.visible = false;
	}

	
}


/*
	other view methods
*/

function onFastFwd()
{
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

	frame = 9
    seconds = seconds - seconds % 1;

    time4.left = -( seconds % 10 ) * 16;

    seconds = seconds - ( seconds % 10);
    time3.left = -( ( seconds % 60 ) / 10 ) * 16;

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;
    time2.left = -( seconds % 10 ) * 12;

    seconds = seconds - ( seconds % 10 );
    time1.left = -( seconds / 10 ) * 13;

}

function drawSeekDigits2( seconds )
{
	if(player.currentPlaylist.count==0) return;

	if('true'==theme.loadPreference('seekStatus'))
    {
        seconds = player.currentMedia.duration - seconds;
    }

	frame = 9
    seconds = seconds - seconds % 1;

    time24.left = -( seconds % 10 ) * 12;

    seconds = seconds - ( seconds % 10);
    time23.left = -( ( seconds % 60 ) / 10 ) * 15;

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;
    time22.left = -( seconds % 10 ) * 11;

    seconds = seconds - ( seconds % 10 );
    time21.left = -( seconds / 10 ) * 12;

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

function SetTimeShowState2()
{

    if('true'==theme.loadPreference('seekStatus'))
    {
        //timeDash.visible = false;
		time21.upToolTip = time22.upToolTip = time23.upToolTip = time24.upToolTip = timeElapsed2.toolTip;
		theme.savePreference('seekStatus','false');
		
    }
    else
    {
        //timeDash.visible = true;
		time21.upToolTip = time22.upToolTip = time23.upToolTip = time24.upToolTip = timeRemaining2.toolTip;
		theme.savePreference('seekStatus','true');
		
    }

	seconds = seek2.value;

	drawSeekDigits2( seconds );
	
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
		btnShuffle.downImage = "pl_shuff_hov.png";
	}else{
		btnShuffle.down = false;
		btnShuffle.downImage = "pl_shuff_do.png";
	}

	if(player.settings.getMode('loop'))
	{
		btnRepeat.down = true;
		btnRepeat.downImage = "pl_rep_hov.png";
	}else{
		btnRepeat.down = false;
		btnRepeat.downImage = "pl_rep_do.png";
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


function onPlResize(){
	plLeftStretch.height = (view.height / 2);
	plRightStretch.height = (view.height /2);
}


function onLoadPl()
{
	theme.savePreference( 'plViewer', "true" );

	formatPlColors();

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "Fixed" );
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

	if('--'==theme.loadPreference('albumArt'))
	{
		theme.savePreference('albumArt','false');
	}
	else if('true'==theme.loadPreference('albumArt'))
	{
		btnAlbumArt.downImage = "pl_album_hov.png";
	}
	//
	theme.savePreference('loadList','false');
	theme.savePreference('searchPl','false');

	autoSizeView('plWidth','plHeight');

	if(view.height > 600) view.height = 600; // fix a lisbox issue.. 
	
	fillListBox();

	resizeListBox();

	updateAlbumArt();
	
	onShuffRepeatModeChange();
	
//	btnAlbumArt.down = true;
}

function onClosePl()
{
	saveViewSize('plWidth','plHeight');
}

function formatPlColors()
{

	var plForeground = "#000000";
	var plBackground = "#2e2e2e";
	var plItemPlaying = "#ffffff";
	var plItemPlayingBackground = "#30A3FF";
	var plItemSelect = "#000000";
	var plItemSelectBackground = "#B5B8BF";
	var plItemSelectFocus = "#000000";
	var plItemSelectFocusBackground = "#D1D3D8";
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
		plAlbumArt.visible = true;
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
		btnAlbumArt.downImage = "pl_album_do.png";
		
		theme.savePreference('albumArtOff','true');
	}
	else
	{
		theme.savePreference('albumArt','true');
		plAlbumArt.visible = true;
		btnAlbumArt.down = true;
		btnAlbumArt.downImage = "pl_album_hov.png";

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

		playlist1.playlist = player.currentPlaylist;

	}
}

function test()
{
	
	var lbItem = plListBox1.getItem(plListBox1.selectedItem);

//	var lbCurrentItem;

	if (lbItem == "Now Playing" && player.openState==7)
	{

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
		
		if(view.width < 600)view.width = 600;
		
		btnCdRip.downImage = "pl_rip_hov.png";
		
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
		
		btnCdRip.downImage = "pl_rip_do.png";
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

	
	setSpeaker();
	
//	setPresetText();
	
	if(eq.enhancedAudio)
	{
		setSrsOn()
	}
	else
	{
		setSrsOff('0')
	}
/*
	*/
	
	if("false"==theme.loadPreference("soundFX"))
	{
		btnSoundFx.downImage = "eq_fx_hov.png";
	}
	if(eq.crossFade)
	{
		btnXfade.downImage = "eq_xfade_hov.png";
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

	setSpeaker();	
}

function setSpeaker()
{
	var speaker = eq.speakerSize;
	eval("speakerText.image='speaker_" + speaker + ".png'");
}

function toggleSkinFx(){
	if("true"==theme.loadPreference("soundFX")){
		theme.savePreference("soundFX", "false");
		btnSoundFx.downImage = "eq_fx_hov.png";
		
	}else{
		theme.savePreference("soundFX", "true");
		btnSoundFx.downImage = "eq_fx_do.png";
	}
}

function toggleXfade()
{
	eq.crossFade = !eq.crossFade;
	eq.crossFadeWindow=7000;
	if(eq.crossFade)
	{
		btnXfade.downImage = "eq_xfade_hov.png";
	}
	else
	{
		btnXfade.downImage = "eq_xfade_do.png";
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
		setSrsOff('300')
	}
}

function setSrsOn()
{
	eq.enhancedAudio = true;
//	SrsSpeaker.foregroundColor = "#1d427a";
	speakerText.alphaBlendTo(255,300);
	btnLabelTruBass.alphaBlendTo(255,300);
	btnLabelWowEffect.alphaBlendTo(255,300);
//	truBass.alphaBlendTo(255,300);
//	wowEffect.alphaBlendTo(255,300);
	truBass.enabled = wowEffect.enabled = true;
//	btnLabelSRS.alphaBlendTo(255,300);
	btnSrs.down = true;
	wowEffect.cursor = "hand";
	truBass.cursor = "hand";
	
	btnSrs.downImage = "eq_srs_hov.png";
}

function setSrsOff(speed)
{
	eq.enhancedAudio = false;
//	SrsSpeaker.foregroundColor = "#5B87B9";
	speakerText.alphaBlendTo(100,speed);
	btnLabelTruBass.alphaBlendTo(100,speed);
	btnLabelWowEffect.alphaBlendTo(100,speed);
//	truBass.alphaBlendTo(100,speed);
//	wowEffect.alphaBlendTo(100,speed);
//	btnLabelSRS.alphaBlendTo(100,speed);
	truBass.enabled = wowEffect.enabled = false;
	btnSrs.down = false;
	wowEffect.cursor = "system";
	truBass.cursor = "system";
	
	btnSrs.downImage = "eq_srs_do.png";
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


function onVisResize(){
	visLeftStretch.height = (view.height / 2);
	visRightStretch.height = (view.height /2);
}





/*
	video load & exit
*/

function onLoadVid(){
	theme.savePreference( 'vidViewer', "true" );
/*
	if("true"==theme.loadPreference("vidRemoteViewer"))
	{
		theme.savePreference('remoteCallVidRemoteStart', 'true');
	}
*/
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

///	updateMetadata2('status');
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

	view.width = viewWidth + 46;
	view.height = viewHeight + 225;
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
		vidBack.alphaBlendTo(255,400);
		view.width = 341;
		view.height = 412;
		
	}
}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-155,speed);
		
		vidDrawerFrame.visible = true;
		btnVidDrawer.down = true;
		btnVidDrawer.downImage = "vid_drawer_on_no.png";
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-310,speed);
		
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
	vidLeftStretch.height = (view.height / 2)-50;
	vidRightStretch.height = (view.height /2)-50;
}

