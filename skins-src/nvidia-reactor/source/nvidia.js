/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	NVIDIA Reactor
*/

/*
	main mode ((super) modified version)
*/

function onLoadMain()
{
	// visuals ON by default...
	if('--'==theme.loadPreference('audioVis'))
	{
		theme.savePreference('audioVis','true');
	}

	// clear vid
	theme.savePreference('videoItem','false');
	theme.savePreference('introAnim','true');

//	audioModeToggle()

	volume.value = player.settings.volume;

	loadSoundPref();

	setTimeStatus();

	theme.savePreference('loadList','false');
	theme.savePreference('loadCopyList','false');
	// keep the Now Playing list intact...
	theme.savePreference('nList','Now Playing');

	// album art OFF by default... 
	if('--'==theme.loadPreference('albumArt'))
	{
		theme.savePreference('albumArt','false');
	}

	if ('true'==theme.loadPreference('eqViewer'))
	{
		theme.openView( 'eqView' );
	}

	//updateZoomToolTip();
	onChangeMainPlayerState();
	
	if('true'==theme.loadPreference('videoItem')&&'true'==theme.loadPreference('vidRemoteViewer'))
	{
		theme.openView( 'vidRemoteView' );
	}

	updateMetadata('status');

	// format the playlist colors, columns, etc...
	onLoadPl();

}

function setTimeStatus()
{

	if('--'==theme.loadPreference('seekStatus'))
	{
		theme.savePreference('seekStatus','false');
	}
	
	if('false'==theme.loadPreference('seekStatus'))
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

function onCloseMain() {
	//theme.savePreference('seekStatus',seekStatus);
}


function onChangeMainPlayerState()
{
	if (player)
	{
		switch (player.playState)
		{

			case 2:		// paused
				
				
				// audio vis...
				showAudioPauseVis();
				
				break;
			case 3: 	//playing
			
				// determine if a video is playing...
				checkForVideoPlaying();

				if('true'==theme.loadPreference('modeVis'))
				{
					getVisMeta();
					pauseAnim.alphaBlend = 0;
					playbackAnim.alphaBlend = 0;
				}

				// audio vis... 
				showAudioPlaybackVis();

				break;
			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop"))
	{
		
		if('true'==theme.loadPreference('videoItem')&&'true'==theme.loadPreference('modeVid'))
		{
			theme.savePreference('videoItem','false');
			audioModeToggle();
		}
		else
		{
			theme.savePreference('videoItem','false');
		}

		hideAudioVis();

	}

}

function checkForVideoPlaying()
{
	if('false'==theme.loadPreference('videoItem')&&player.currentMedia.ImageSourceWidth>0)
	{
		if('true'==theme.loadPreference('introAnim'))
		{
			introAnim.visible = false;
			theme.savePreference('introAnim','false');
			introStatus = !introStatus;
			view.timerInterval = 100;
		}
		
		vidModeToggle();
		theme.savePreference('videoItem','true');
		checkForVideoZoom();
		//introAnim.visible = false;
		//view.timerInterval = 0;
		updateZoomToolTip();
	}
}

var fCount = 1

var introStatus = false;

function onViewTimer()
{
	if(!introStatus&&'true'==theme.loadPreference('introAnim'))
	{
		checkSoundPref('intro.wav');
		introStatus = !introStatus;
	}
	if('true'==theme.loadPreference('introAnim'))
	{
		fCount++
		introAnim.backgroundImage = "frames/intro_f" + fCount + ".jpg";
		view.timerInterval = 50;
		if(fCount==2)
		{
			view.timerInterval = 500;
		}
		else if(fCount==33||fCount==78||fCount==94)
		{
			view.timerInterval = 500;
		}
		else if(fCount==128)
		{
			introAnim.alphaBlendTo(0,500);
			theme.savePreference('introAnim','false');
			view.timerInterval = 100;
		}
	}
	else
	{
		if ('true'==theme.loadPreference('eqViewer'))
		{
			btnEq.down = true;
		}
		else
		{
			btnEq.down = false;
		}
		if('true'==theme.loadPreference('videoItem')&&'true'==theme.loadPreference('vidRemoteViewer'))
		{
			// vid remote down...
			btnRemote.down = true;
		}
		else
		{
			btnRemote.down = false;
		}
	}
}

// view timer...
function onViewTimer2()
{
	if('true'==theme.loadPreference('introAnim'))
	{
		introAnim.backgroundImage = "m_intro_anim.gif";
		view.timerInterval = 9000;
		theme.savePreference('introAnim','false');
		
	}
	else
	{
		audioModeToggle();
		view.timerInterval = 0;
	}
	
}


function audioModeToggle()
{
	
	// fault the view to video mode when needed...
	if('true'==theme.loadPreference('videoItem'))
	{
		vidModeToggle();
		return;
	}

	modeCleanUp();
	theme.savePreference('modeAudio','true');

	setModesMinWidth('audio');
	mainModeAudio.visible = true;
	mainModePlaylist.visible = false;
	mainModeVis.visible = false;
	mainModeVid.visible = false;

	playbackAnim.left = 44;
	playbackAnim.top = 106;
	playbackAnim.width = 197;
	playbackAnim.height = 87;
	
	mainResize.visible = false;

	playlist2.visible = false;
	playlist1.visible = false;

	if('true'==theme.loadPreference('audioVis'))
	{
		setAudioVis();
		btnAudioAnim.down = true;
		
	}
}

function visModeToggle()
{
	modeCleanUp();
	theme.savePreference('modeVis','true');

	setModesMinWidth('vis');
	mainResize.visible = true;
	mainModeAudio.visible = false
	mainModePlaylist.visible = false;
	mainModeVis.visible = true;
	mainModeVid.visible = false;
	
	playlist2.visible = false;
	playlist1.visible = false;

	onLoadVis();

	removeAudioVisuals();
}

function vidModeToggle()
{
	modeCleanUp();
	theme.savePreference('modeVid','true');
	
	setModesMinWidth('vid');
	mainResize.visible = true;
	mainModeAudio.visible = false
	mainModePlaylist.visible = false;
	mainModeVis.visible = false;
	mainModeVid.visible = true;

	playlist2.visible = false;
	playlist1.visible = false;

	removeAudioVisuals();

	if('true'==theme.loadPreference('vidRemoteViewer'))
	{
		theme.openView( 'vidRemoteView' );
	}

	updateZoomToolTip();
}


function removeAudioVisuals()
{

	playbackAnim.left = -44;
	playbackAnim.top = -106;
	
	plPlaybackAnim.left = -44;
	plPlaybackAnim.top = -106;
	
	playbackAnim.width = 0;
	playbackAnim.height = 0;
	plPlaybackAnim.width = 0;
	plPlaybackAnim.height = 0;

	plPauseAnim.alphaBlend = 0;
	plPlaybackAnim.alphaBlend = 0;
	playbackAnim.alphaBlend = 0;
	pauseAnim.alphaBlend = 0;
}

function plModeToggle()
{
	modeCleanUp();
	theme.savePreference('modePl','true');

	setModesMinWidth('playlist')
	mainResize.visible = true;
	mainModeAudio.visible = false;
	mainModePlaylist.visible = true;
	mainModeVis.visible = false;
	mainModeVid.visible = false;

	plLibText.value = "Media Library";
	
	plListBox1.visible = true;
	plListBox2.visible = false;	
	playlist2.visible = false;
	playlist1.visible = true;

	plPlaybackAnim.left = 23;
	plPlaybackAnim.top = 15;
	plPlaybackAnim.width = 135;
	plPlaybackAnim.height = 135;

	if('false'==theme.loadPreference('loadList'))
	{
		fillListBox()
		
	}
	resizeListBox();

	if('true'==theme.loadPreference('audioVis'))
	{
		setAudioVis();
		btnAudioAnim.down = true;
	}
	
	if('true'==theme.loadPreference('albumArt'))
	{
		updateAlbumArt();
		btnAlbumArt.down = true;
	}
	
	if('true'==theme.loadPreference('plVis'))
	{
		visEffects2.visible = true;
		btnVis.down = true;
	}
	
	// set tooltips
	btnRipCd.down = false;
	//btnRipCd.upToolTip = locRipCd.toolTip;
	btnPlMode.upToolTip = locHidePl.toolTip;
	
	resizeListBox();
	//updatePlInfo();
}

function plCopyModeToggle()		// activates playlist2... 
{
	if('true'==theme.loadPreference('modePlCopy'))
	{
		plModeToggle()
		return;
	}
	
	modeCleanUp();
	theme.savePreference('modePlCopy','true');
	setModesMinWidth('playlist')
	mainResize.visible = true;
	mainModeAudio.visible = false
	mainModePlaylist.visible = true;
	mainModeVis.visible = false;
	mainModeVid.visible = false;

	plLibText.value = "Rip Audio CD";

	plListBox1.visible = false;
	plListBox2.visible = true;	
	playlist2.visible = true;
	playlist1.visible = false;

	if('false'==theme.loadPreference('loadCopyList'))
	{
		fillCopyListBox();
	}

	if('true'==theme.loadPreference('audioVis'))
	{
		setAudioVis();
		btnAudioAnim.down = true;
	}

	if('true'==theme.loadPreference('albumArt'))
	{
		updateAlbumArt();
		btnAlbumArt.down = true;
	}
	
	//set tooltips;
	btnRipCd.down = true;
	//btnRipCd.upToolTip = locShowPl.toolTip;
	btnPlMode.upToolTip = locShowPl.toolTip;
	
	//updatePlInfo('cd');
}

// playlist exclusive call
function multiModeToglePl()
{
	if('true'==theme.loadPreference('modePlCopy'))
	{
		plModeToggle();
	}
	else
	{
		audioModeToggle();
	}
}

function multiModeToggleVis()
{
	var shift = (event.shiftKey ? true : false);
	
	if(shift)
	{
		visModeToggle();
		return;
	}

	if('true'==theme.loadPreference('plVis'))
	{
		theme.savePreference('plVis','false');
		visEffects2.visible = false;
		btnVis.down = false;
	}
	else
	{
		theme.savePreference('plVis','true');
		visEffects2.visible = true;
		btnVis.down = true;
		
		if('true'==theme.loadPreference('audioVis'))
		{
			theme.savePreference('audioVis','false');
			btnAudioAnim.down = false;
			hideAudioVis();
		}
		else if('true'==theme.loadPreference('albumArt'))
		{
			theme.savePreference('albumArt','false');
			plAlbumArt.visible = false;
			btnAlbumArt.down = false;
		}

	}
}

// clear the mess.. err preferences
function modeCleanUp()
{
	if('true'==theme.loadPreference('modePl')||'true'==theme.loadPreference('modePlCopy'))
	{
		// keeping this as a saved attribute... but don't need to see it in the non-pl modes...
		plAlbumArt.visible = false;
	}
	else if('true'==theme.loadPreference('modeVis'))
	{
		onCloseVis();
	}


	theme.savePreference('modeAudio','false');
	theme.savePreference('modeVis','false');
	theme.savePreference('modePl','false');
	theme.savePreference('modeVid','false');
	theme.savePreference('modePlCopy','false');
}

/// player size will be global... 
function setModesMinWidth(mode)
{
	if(mode=="audio"||mode=="vis"||mode=="vid")
	{
		mainModeMetadata.left = 55;
		mainModeMetadata.width = view.width-101;
		view.minWidth = 285;
		view.minHeight = 301;
		if(mode=="audio")
		{
			view.width = view.minWidth;
			view.height = view.minHeight;
			return;
		}
	}
	else if(mode=="playlist")	// playlist needs to be a bigger... 
	{
		mainModeMetadata.left = 220;
		mainModeMetadata.width = view.width-266;
		view.minWidth = 700;
		view.minHeight = 480;
	}

	autoSizeView('mWidth' , 'mHeight');
}

function onPlayerResize()
{
	onMetaResize();
	if('true'==theme.loadPreference('modePl'))
	{
		resizeListBox();
	}
	//saveViewSize('mainWidth' , 'mainHeight');
}

/*
	pl group functions
*/

function onLoadPl()
{
	// format playlist1
	playlist1.backgroundColor = "#ffffff";
	playlist1.foregroundcolor = "#000000";
	playlist1.itemPlayingColor = "#000000";
	playlist1.itemPlayingBackgroundColor = "#9ee251";
	playlist1.disabledItemColor = "#666666";
	playlist1.statusTextColor = "#fec017";
	// break;
	playlist1.statusColor="#000000";
	//break;
	playlist1.itemSelectedBackgroundColor = "#cccccc";
	playlist1.itemSelectedColor = "#555555";
	playlist1.itemSelectedBackgroundFocusLostColor = "#a0a0a0"
	playlist1.itemSelectedFocusLostColor = "#2e2e2e";

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "Fixed" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );

	// format playlist2
	playlist2.backgroundColor = "#ffffff";
	playlist2.foregroundcolor = "#000000";
	playlist2.itemPlayingColor = "#000000";
	playlist2.itemPlayingBackgroundColor = "#9ee251";
	playlist2.disabledItemColor = "#666666";
	playlist2.statusTextColor = "#fec017";
	// break;
	playlist2.statusColor="#000000";
	//break;
	playlist2.itemSelectedBackgroundColor = "#cccccc";
	playlist2.itemSelectedColor = "#555555";
	playlist2.itemSelectedBackgroundFocusLostColor = "#a0a0a0"
	playlist2.itemSelectedFocusLostColor = "#2e2e2e";

	var index = 0;

	playlist2.setColumnResizeMode( index++, "Fixed" );
    playlist2.setColumnResizeMode( index++, "Stretches" );
    playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist2.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist2.setColumnResizeMode( index++, "AutosizeHeader" );

}

function updateAlbumArt()
{

	if('true'==theme.loadPreference('albumArt')&&('true'==theme.loadPreference('modePl')||'true'==theme.loadPreference('modePlCopy')))
	{
		plAlbumArt.visible = true;
		plAlbumArt.backgroundImage = "";
		plAlbumArt.backgroundImage = "WMPImage_AlbumArtLarge";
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
	}
	else
	{
		theme.savePreference('albumArt','true');
		plAlbumArt.visible = true;
		btnAlbumArt.down = true;

		updateAlbumArt();

		if('true'==theme.loadPreference('audioVis'))
		{
			theme.savePreference('audioVis','false');
			btnAudioAnim.down = false;
			hideAudioVis();
		}
		if('true'==theme.loadPreference('plVis'))
		{
			theme.savePreference('plVis','false');
			visEffects2.visible = false;
			btnVis.down = false;
		}
	}
}

function fillListBox()
{
	// clear the listbox...
	plListBox1.deleteAll()

	// add intial items...
	plListBox1.appendItem("Now Playing")


	var playlistCollection = player.playlistCollection;
	var playlistArray = playlistCollection.getAll();
	var playlistCount = playlistArray.count;

	var cdromCollection = player.cdromCollection;

	for (var i = 0; i < cdromCollection.Count; i++)
	{
		var cdPlaylists = new Array();
		plListBox1.appendItem ("Drive " + cdromCollection.item(i).driveSpecifier + " " + cdromCollection.item(i).Playlist.Name);
	}

	for (var i = 0; i < playlistCount; i++)
	{
		plListBox1.appendItem(playlistArray.item(i).getItemInfo("Title"));		
	}

	theme.savePreference('loadList','true')
	
	plListBox1.selectedItem = 0;
	
}

// keep the listbox size constant... 
function resizeListBox()
{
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

//////////////////////////////////////////////
function getSelPlaylist()
{
	// just to get vs out of my case...
	if('false'==theme.loadPreference('loadList'))
	{
		return;
	}

	theme.savePreference('selectAudioCd','false');

	var lbItem = plListBox1.getItem(plListBox1.selectedItem);
	var lbCurrentItem;

	var currentList = theme.loadPreference('nList');

	if (lbItem == "Now Playing")
	{
		if(currentList == 'Now Playing')
		{
			lbCurrentItem = player.currentPlaylist
		}
		else
		{
		
			if(currentList=='Open File')
			{
				currentList = player.currentPlaylist.Name;
				theme.savePreference('nList', player.currentPlaylist.Name );
			}

			var npList1 = player.playlistCollection.getByName( currentList );

			if (npList1.count > 0)
			{
				lbCurrentItem = npList1.item(0);
				
			}
			else
			{
				lbCurrentItem = player.currentPlaylist;
				
			}

		}

		playlist1.playlist = lbCurrentItem;
		//theme.savePreference('nList', player.currentPlaylist.Name );

		//updatePlInfo();
		//debug();
		// killed code.. bleh
		return;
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

	//updatePlInfo();
	//debug();
}

//////////////////////////////////////////////
// older version in case new one gets out of control...
function getSelPlaylist2()
{
	// just to get vs out of my case...
	if('false'==theme.loadPreference('loadList'))
	{
		return;
	}

	theme.savePreference('selectAudioCd','false');

	var lbItem = plListBox1.getItem(plListBox1.selectedItem);
	var lbCurrentItem;

	var currentList = theme.loadPreference('nList');

	if (lbItem == "Now Playing")
	{
		if(currentList == 'Now Playing')
		{
			lbCurrentItem = player.currentPlaylist
		}
		else
		{
		
			if(currentList=='Open File')
			{
				currentList = player.currentPlaylist.Name;
				theme.savePreference('nList', player.currentPlaylist.Name );
			}

			var npList1 = player.playlistCollection.getByName( currentList );

			if (npList1.count > 0)
			{
				lbCurrentItem = npList1.item(0);
				
			}
			else
			{
				lbCurrentItem = player.currentPlaylist;
				
			}

		}

		playlist1.playlist = lbCurrentItem;
		//theme.savePreference('nList', player.currentPlaylist.Name );

		//updatePlInfo();
		//debug();
		// killed code.. bleh
		return;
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

	//updatePlInfo();
	//debug();
}


function playSelPlaylist()
{
	currentList = player.currentPlaylist.Name
	selectList = plListBox1.getItem(plListBox1.selectedItem)
	
	if(selectList == "Now Playing")
	{
		player.controls.play();
		theme.savePreference('nList', player.currentPlaylist.Name );
		return;
	}

	if( currentList != selectList )
	{
		player.currentPlaylist = playlist1.playlist;
		player.currentPlaylist.Name = selectList;
	}

	theme.savePreference('nList', selectList );	// remember the selected playlist...

	player.controls.play();
	plListBox1.selectedItem = 0;

//	updatePlInfo();
}

function onCdRomChange()
{

	if('true'==theme.loadPreference('modePl'))
	{
		fillListBox();
	}
	else
	{
		theme.savePreference('loadList','false')
	}
	if('true'==theme.loadPreference('modePlCopy'))
	{
		fillCopyListBox();
	}
	else
	{
		theme.savePreference('loadCopyList','false')
	}
}

function openMediaFile( media )
{
	if(media=='file')media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if(media)
	{
		// some modifications to the now playing list...

	//	currentList = player.currentPlaylist.Name
		if('true'==theme.loadPreference('loadList'))
		{
			theme.savePreference('nList', "Open File" );
		}
	
		player.URL = media;

//		var fileList = player.playlistCollection.getByName( 'Open File' );
		//fileList.insertItem(0, media)
		 
		player.controls.play();

	//	fileList.insertItem(1, media);
		
		plListBox1.selectedItem = 0;
	}
}

// this is not working!!
function onCollectionChange()
{

	currentList = player.currentPlaylist.Name
	selectList = plListBox1.getItem(plListBox1.selectedItem)
	npList = theme.loadPreference('nList');

	if (currentList != npList ){

		//if(selectList == "Now Playing") return;
		
		theme.savePreference('nList', currentList );	// remember the selected playlist...
		
		if( currentList != selectList )
		{
			player.currentPlaylist = playlist1.playlist;
			player.currentPlaylist.Name = selectList;
		}
	
		//player.controls.play();
		plListBox1.selectedItem = 0;

		updatePlInfo();
	}
}

function updatePlInfo(type)
{
	if(type=='cd')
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

	var count = plList.count;

	plNameText.value = count + " Items / " + size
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

function searchMediaLb()
{
	if ( event.keyCode == 13 ) 
	{
		onMlSearch(plSearchEdit.value)
	}

	if(plSearchEdit.value=="" || plSearchEdit.value=="Search for media..." )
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
	if(plSearchEdit.value=="Search for media...")
	{
		plSearchEdit.value = "";
	}
}

function searchOnBlur()
{
	if(plSearchEdit.value=="")
	{
		plSearchEdit.value = "Search for media...";
	}
}

function onMlSearch( value )
{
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


/*
	vis group functions
*/

function onLoadVis()
{
	// just to play nice with some vis plugs that don't wanna play nice...
	try
	{
		visEffects.currentEffectType = mediacenter.effectType;
		visEffects.currentPreset = mediacenter.effectPreset;
	}
	catch(err)
	{
		// do nothing...
	}

	getVisMeta();
	getVisRating();
	setVisEffectsText();
}

function onCloseVis()
{
	// once again.. otherwise this will go and break the player...
	try
	{
		mediacenter.effectType = visEffects.currentEffectType;
		mediacenter.effectPreset = visEffects.currentPreset;
	}
	catch(err)
	{
		// do nothing.. and return...
		return;
	}
}

function setAudioVis()
{
	if(player.playState==3)
	{
		showAudioPlaybackVis();
	}
	else if(player.playState==2)
	{
		showAudioPauseVis();
	}
}

function showAudioPlaybackVis()
{
	if('true'==theme.loadPreference('audioVis'))
	{
		if('true'==theme.loadPreference('modeAudio'))
		{
			if(pauseAnim.alphaBlend==255)
			{
				pauseAnim.alphaBlendTo(0,500);
				playbackAnim.alphaBlend = 255;
			}
			else if(playbackAnim.alphaBlend==0)
			{
				playbackAnim.alphaBlendTo(255,500);
				pauseAnim.alphaBlend = 0;
			}
		}
		else if('true'==theme.loadPreference('modePl')||'true'==theme.loadPreference('modePlCopy'))
		{
			// show pl anim...
			if(plPauseAnim.alphaBlend==255)
			{
				plPauseAnim.alphaBlendTo(0,500);
				plPlaybackAnim.alphaBlend = 255;
			}
			else if(plPlaybackAnim.alphaBlend==0)
			{
				plPlaybackAnim.alphaBlendTo(255,500);
				plPauseAnim.alphaBlend = 0;
			}
		}
	}
}

function showAudioPauseVis()
{
	if('true'==theme.loadPreference('audioVis'))
	{
		if('true'==theme.loadPreference('modeAudio'))
		{
			if(pauseAnim.alphaBlend==0)
			{
				pauseAnim.alphaBlendTo(255,500);
				//playbackAnim.alphaBlend = 0;
			}
		}
		else if('true'==theme.loadPreference('modePl')||'true'==theme.loadPreference('modePlCopy'))
		{
			// show pl anim... 
			if(plPauseAnim.alphaBlend==0)
			{
				plPauseAnim.alphaBlendTo(255,500);
			}
		}
	}
}

function hideAudioVis()
{
	var speed = 200;
	
	if('true'==theme.loadPreference('modeAudio'))
	{
		plPauseAnim.alphaBlend = 0;
		plPlaybackAnim.alphaBlend = 0;
	
		if(pauseAnim.alphaBlend==255)
		{
			pauseAnim.alphaBlendTo(0,speed);
			playbackAnim.alphaBlend = 0;
		}
		else if(pauseAnim.alphaBlend==0)
		{
			playbackAnim.alphaBlendTo(0,speed);
			pauseAnim.alphaBlend = 0;
		}
		else
		{
			pauseAnim.alphaBlendTo(0,speed);
			playbackAnim.alphaBlend = 0;
		}
		
		// set the playlist anims to 0 alpha...
	}
	else if('true'==theme.loadPreference('modePl')||'true'==theme.loadPreference('modePlCopy'))
	{
		// hide the audio vis stuff
		playbackAnim.alphaBlend = 0;
		pauseAnim.alphaBlend = 0;
		// hide pl anims... 
		if(plPauseAnim.alphaBlend==255)
		{
			plPauseAnim.alphaBlendTo(0,speed);
			plPlaybackAnim.alphaBlend = 0;
		}
		else if(plPauseAnim.alphaBlend==0)
		{
			plPlaybackAnim.alphaBlendTo(0,speed);
			plPauseAnim.alphaBlend = 0;
		}
		else
		{
			plPauseAnim.alphaBlendTo(0,speed);
			plPlaybackAnim.alphaBlend = 0;
		}
	}
}

function togglePlaybackAnim()
{
	if('true'==theme.loadPreference('audioVis'))
	{
		theme.savePreference('audioVis','false');
		btnAudioAnim.down = false;
		hideAudioVis();
		
		//mainResize.visible = true;
	}
	else
	{
		theme.savePreference('audioVis','true');
		btnAudioAnim.down = true;
		setAudioVis();

		if('true'==theme.loadPreference('albumArt'))
		{
			theme.savePreference('albumArt','false');
			plAlbumArt.visible = false;
			btnAlbumArt.down = false;
		}
		
		if('true'==theme.loadPreference('modeAudio'))
		{
			setModesMinWidth('audio');
			//mainResize.visible = false;
		}
		
		if('true'==theme.loadPreference('plVis'))
		{
			theme.savePreference('plVis','false');
			visEffects2.visible = false;
			btnVis.down = false;
		}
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
        //timeDash.visible = false;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeElapsed.toolTip;
		theme.savePreference('seekStatus','false');
		
    }
    else
    {
        //timeDash.visible = true;
		time1.upToolTip = time2.upToolTip = time3.upToolTip = time4.upToolTip = timeRemaining.toolTip;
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
				metadata.value = "Waiting for media...";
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
	
			metadata.value = status + " - " + author + " - " + name + " / " + playlist;
			
			metadata.scrolling = (metadata.textWidth>metadata.width);
	
		}
		else if("playlist"==type)
		{
			if(player.currentPlaylist.count==0) return;
	
			var playlist = player.currentPlaylist.Name;
			var author = player.currentMedia.getItemInfo("author");
			var name = player.currentmedia.name;
			var status = player.status;
			
			metadata.value = author + " - " + name + " / " + playlist;
	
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

function onMetaResize()
{
	metadata.scrolling = (metadata.textWidth>metadata.width);
}

function createOpenFileList()
{
	var fileList = player.playlistCollection.getByName( 'Open File' );
		
	if(!fileList.count > 0)
	{
		fileList = player.playlistCollection.newPlaylist("Open File");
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

function autoSizeView(width, height)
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
			openMediaFile('file');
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
	vis stuff
*/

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
function hideVisEffectsText()
{
	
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
	EQ stuff
*/

function onLoadEq(){
	theme.savePreference( 'eqViewer', "true" );
	
	setSpeaker();
	
	if(eq.enhancedAudio)
	{
		setSrsOn()
	}
	else
	{
		setSrsOff('0')
	}
	
	if(eq.crossFade)
	{
		setXfadeOn();
	}
	
	if("false"==theme.loadPreference("soundFX"))
	{
		theme.savePreference("soundFX", "false");
		btnSoundFx.image = "eq_fx_on.png";
		btnSoundFx.upToolTip = "Turn On Skin Sounds";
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

function setSrsOn()
{
	eq.enhancedAudio = true;

	speakerText.alphaBlendTo(255,300);
	btnLabelTruBass.alphaBlendTo(255,300);
	btnLabelWowEffect.alphaBlendTo(255,300);
//	truBass.visible = wowEffect.visible = true;
//	btnLabelSRS.alphaBlendTo(255,300);
//	btnSrsOn.down = true;
//	btnSrsOff.down = false;
	btnSrsOn.image = "srs_on_no.png";
	btnSrsOff.image = "srs_off_dis.png";
}

function setSrsOff(speed)
{
	eq.enhancedAudio = false;

	speakerText.alphaBlendTo(70,speed);
	btnLabelTruBass.alphaBlendTo(70,speed);
	btnLabelWowEffect.alphaBlendTo(70,speed);
//	btnLabelSRS.alphaBlendTo(70,speed);
//	truBass.visible = wowEffect.visible = false;
//	btnSrsOn.down = false;
//	btnSrsOff.down = true;
	btnSrsOn.image = "srs_on_dis.png";
	btnSrsOff.image = "srs_off_no.png";
}

function toggleEqXfade()
{
	eq.crossFade = !eq.crossFade;
	
	if(eq.crossFade)
	{
		setXfadeOn()
	}
	else
	{
		setXfadeOff()
	}
}

function setXfadeOn()
{
	eq.crossFade = true;
	eq.crossFadeWindow=7000
	btnXfade.image = "eq_xfade_on.png";
	btnXfade.upToolTip = locXfadeOff.toolTip;
}

function setXfadeOff()
{
	eq.crossFade = false;
	btnXfade.image = "eq_xfade_no.png";
	btnXfade.upToolTip = locXfadeOn.toolTip;
}

function toggleSkinFx()
{
	if("true"==theme.loadPreference("soundFX"))
	{
		theme.savePreference("soundFX", "false");
		btnSoundFx.image = "eq_fx_on.png";
		btnSoundFx.upToolTip = "Turn On Skin Sounds";
	}
	else
	{
		theme.savePreference("soundFX", "true");
		btnSoundFx.image = "eq_fx_no.png";
		btnSoundFx.upToolTip = "Turn Off Skin Sounds";
	}
}

/*
	vid remote... & other vid stuff
*/

function onLoadRemote()
{
	theme.savePreference( 'vidRemoteViewer', "true" );
}

function onVidZoom()
{
	if("false"==theme.loadPreference("videoZoom"))
	{
		mediacenter.videoZoom = 50;
	}
	if(mediacenter.videoZoom < 76)
	{
		mediacenter.videoZoom = 100;
	}
	else if(mediacenter.videoZoom <101)
	{
		mediacenter.videoZoom = 150;
	}
	else if
	(mediacenter.videoZoom < 156)
	{
		mediacenter.videoZoom = 200;
	}
	else
	{
		mediacenter.videoZoom = 75;
	}

	setToZoomSize();
	updateZoomToolTip();
}

function setToZoomSize()
{
	theme.savePreference("videoZoom" , "true");

	var zoom = mediacenter.videoZoom;
	var viewWidth = (player.currentMedia.imageSourceWidth * (zoom/100.00));
	var viewHeight = (player.currentMedia.imageSourceHeight * (zoom/100.00));

	view.width = viewWidth + 90;
	view.height = viewHeight + 214;
	
	// keep the player size global..
	saveViewSize('mWidth' , 'mHeight');
}

function onVideoResize()
{
	theme.savePreference("videoZoom" , "false");
	updateZoomToolTip();

}

function updateZoomToolTip()
{
	if("false"==theme.loadPreference("videoZoom"))
	{
		btnZoom.upToolTip = vidSetTip.toolTip;
		return;
	}
	
	var nextZoom = "";
	
	btnZoom.upToolTip = vidZoomIn.toolTip + mediacenter.videoZoom + vidZoomMid.toolTip;

	if(mediacenter.videoZoom < 76)
	{
		nextZoom = 100;
	}
	else if(mediacenter.videoZoom <101)
	{
		nextZoom = 150;
	}
	else if(mediacenter.videoZoom < 156)
	{
		nextZoom = 200;
	}
	else
	{
		nextZoom = 75;
	}

	btnZoom.upToolTip += nextZoom + vidZoomOut.toolTip;

}

function checkForVideoZoom()
{
	if(player.openState!=13) return;
	
	if("false"==theme.loadPreference("videoZoom"))
	{
		autoSizeView('mWidth' , 'mHeight');
		theme.savePreference("videoZoom" , "false");
	}
	else
	{
		setToZoomSize();
	}
}

function onChangeRemotePlayerState()
{
	if (player)
	{
		switch (player.playState)
		{
			case 2:
			case 3:
				if(!player.currentMedia.ImageSourceWidth>0)
				{
					view.close();
				}
			break;
		}
	}
}


