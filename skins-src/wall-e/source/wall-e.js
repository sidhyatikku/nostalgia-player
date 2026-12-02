/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	Wall-e
*/

var userProx = true;
var colorState = 0;
var vidStatus = false;

var vidxOffset = 22;
var vidyOffset = 126;

function toggleSkinTheme()
{
	switch( colorState )
	{
		case 1:
			//toggleFrame( 1, false );
			toggleFrameVisibility( 2, true );
			toggleFrame( 4 );
			toggleButtons( 2 );
			
			transportSub.width = 170;
			bottomSub.left = view.width-94
			topSub.left = view.width-89;
			topSub.top = 3;
			mute.top = 1;
			vidSub.left = 17;
			vidSub.top = 38;
			vidSub.width = view.width - 35;
			vidSub.height = view.height - 125;
			metaSub.left = 58;
			metaLeft.left = 58;
			
			seekSub.width = view.width/2 - 66;
			volumeSub.width = view.width/2 - 70;
			metaSub.width = view.width-160;
			
			volume.backgroundImage = "m_slider_bg_2.png";
			seek.backgroundImage = "m_slider_bg_2.png";
			volume.foregroundImage = "m_slider_2.png";
			seek.foregroundImage = "m_slider_2.png";
			vidBack.backgroundImage = "vid_back_2.png";
			mute.hoverDownImage = "m_mute_do_hov_2.png";
			
			metaLeft.backgroundImage = "meta_left_2.png";
			metaRight.backgroundImage = "meta_right_2.png";
			
			timeText.foregroundColor = "#ffffff";
			metadata.foregroundColor = "#000000";
			
			vidxOffset = 35;
			vidyOffset = 125;
			break;
		case 2:							// bnl
			// toggle b&l theme
			for(i=10; i<buttonList.length; i++)
			{
				eval(buttonList[i]).image = buttonImage[i] + "no_3.png";
				eval(buttonList[i]).hoverImage = buttonImage[i] + "hov_3.png";
				eval(buttonList[i]).downImage = buttonImage[i] + "do_3.png";
				eval(buttonList[i]).disabledImage = buttonImage[i] + "dis_3.png";
			}
			
			transportSub.width = 170;
			bottomSub.left = view.width-94
			topSub.left = view.width-89;
			topSub.top = 3;
			mute.top = 1;
			vidSub.left = 17;
			vidSub.top = 38;
			vidSub.width = view.width - 35;
			vidSub.height = view.height - 125;
			metaSub.left = 58;
			metaLeft.left = 58;
			
			seekSub.width = view.width/2 - 66;
			volumeSub.width = view.width/2 - 70;
			metaSub.width = view.width-160;
		
			bnlLogoFade.alphaBlendTo(255,500);
			bnlResizeFade.alphaBlendTo(255,500);
			
			volume.backgroundImage = "m_slider_bg_3.png";
			seek.backgroundImage = "m_slider_bg_3.png";
			volume.foregroundImage = "m_slider_3.png";
			seek.foregroundImage = "m_slider_3.png";
			vidBack.backgroundImage = "vid_back_3.png";
			mute.hoverDownImage = "m_mute_do_hov_2.png";
			
			metaLeft.backgroundImage = "meta_left_2.png";
			metaRight.backgroundImage = "meta_right_2.png";
			
			timeText.foregroundColor = "#ffffff";
			metadata.foregroundColor = "#000000";
			
			vidxOffset = 35;
			vidyOffset = 125;
			break;
		case 3:							// wall-e
			toggleFrame( 1 )
			toggleFrameVisibility( 2, false );
			//toggleFrame( 1, true );
			toggleButtons( 1 )
			colorState = 0;
			
			transportSub.width = 180;
			bottomSub.left = view.width-88;
			topSub.left = view.width-87;
			topSub.top = 4;
			mute.top = 0;
			vidSub.left = 11;
			vidSub.top = 33;
			vidSub.width = view.width - 22;
			vidSub.height = view.height - 126;
			metaSub.left = 23;
			metaLeft.left = 23;
			
			seekSub.width = view.width/2 - 72;
			volumeSub.width = view.width/2 - 72;
			metaSub.width = view.width-124;
			
			volume.backgroundImage = "m_slider_bg_1.png";
			seek.backgroundImage = "m_slider_bg_1.png";
			volume.foregroundImage = "m_slider_1.png";
			seek.foregroundImage = "m_slider_1.png";
			vidBack.backgroundImage = "vid_back_1.png";
			mute.hoverDownImage = "m_mute_do_hov_1.png";
			
			metaLeft.backgroundImage = "meta_left_1.png";
			metaRight.backgroundImage = "meta_right_1.png";
			
			bnlLogoFade.alphaBlend = 0;
			bnlResizeFade.alphaBlend = 0;
			
			timeText.foregroundColor = "#FFF456";
			metadata.foregroundColor = "#ffffff";
			
			vidxOffset = 22;
			vidyOffset = 126;
			break;
	}
	
	theme.savePreference('colorStatus',colorState);
	if("true"==theme.loadPreference("vidSnapper")&&player.playState==3&&player.currentMedia.ImageSourceWidth>0)
	{
		SnapToVideo();
	}
}

function toggleFrameVisibility( id, state)
{
	for(i=1; i<=8; i++)
	{
		eval("sub" + id + "_" + i).visible = state;
	}
}

var frameImages = new Array(
	"",
	"f_top_left_",
	"f_left_tile_",
	"f_bot_left_",
	"f_bot_tile_",
	"f_bot_right_",
	"f_right_tile_",
	"f_top_right_",
	"f_top_tile_"
	)

function toggleFrame( id )
{
	for(i=1; i<=8; i++)
	{
		eval("sub1_" + i).backgroundImage = frameImages[i] + id + ".png";
	}
}

var buttonList = new Array(
	"btnMin",
	"btnClose",
	"btnFull",
	"mute",
	"btnPrev",
	"btnStop",
	"btnPlay",
	"btnPause",
	"btnNext",
	"btnOpen",
	"btnZoom",
	"btnColor"
	)
var buttonImage = new Array(
	"m_min_",
	"m_close_",
	"m_full_",
	"m_mute_",
	"m_prev_",
	"m_stop_",
	"m_play_",
	"m_pause_",
	"m_next_",
	"m_open_",
	"m_zoom_",
	"m_color_"
	)
	
function toggleButtons( id )
{
	for(i=0; i<buttonList.length; i++)
	{
		eval(buttonList[i]).image = buttonImage[i] + "no_" + id + ".png";
		eval(buttonList[i]).hoverImage = buttonImage[i] + "hov_" + id + ".png";
		eval(buttonList[i]).downImage = buttonImage[i] + "do_" + id + ".png";
		eval(buttonList[i]).disabledImage = buttonImage[i] + "dis_" + id + ".png";
	}
}


function onResizePlayer()
{
	timeTextSub.left = transportSub.left + 25;
	volumeSub.left = transportSub.left + 90;
	
	if(colorState==1||colorState==2)
	{
		seekSub.width = view.width/2 - 66;
		volumeSub.width = view.width/2 - 70;
		
		vidSub.width = view.width - 35;
		vidSub.height = view.height - 125;
		
		metaSub.width = view.width-160
	}
	else
	{
		seekSub.width = view.width/2 - 72;
		volumeSub.width = view.width/2 - 72;
		vidSub.width = view.width - 22;
		vidSub.height = view.height - 126;
		
		metaSub.width = view.width-124;
	}

	metadata.scrolling = (metadata.textWidth>metaSub.width);
	//metadata2.scrolling = (metadata.textWidth>metadata.width);
}



////////////////////////////////////////////////////////////////////
// skin stuff
function onLoadSkin()
{

	theme.savePreference("vidViewer", "false");
	theme.savePreference("exitView", "false");
	theme.savePreference("delayPop","true");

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
}

function onCloseSkin()
{
	theme.savePreference("exitView", "false");
	//theme.savePreference('button','idle');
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
		if("true"==theme.loadPreference("delayPop"))
		{
			theme.openView('mainView');
			theme.savePreference("delayPop","false");
		}
		if("true"==theme.loadPreference("remoteCallPl"))
		{
			toggleView('plView','plViewer')
			theme.savePreference("remoteCallPl", "false");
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
		
//		
//		if("false"==theme.loadPreference("vidViewer")&&"true"==theme.loadPreference("vidRemoteViewer"))
//		{
//			theme.closeView( 'vidRemoteView' );
//		}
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
					//theme.openView('videoView');
				
				}
				break;
		}
	}
}


/*
	main mode startup & exit
*/

function onLoadMain(){
	onResizePlayer()
	mediacenter.videoZoom = 100;

	volume.value = player.settings.volume;
	
	theme.savePreference("exitView", "false");
	onLoadVid()

	onChangeMainPlayerState()
	updateMetadata("status");

	if('--'==theme.loadPreference('colorStatus'))
	{
		theme.savePreference('colorStatus',0);
	}
	
	colorState = parseInt( theme.loadPreference("colorStatus") );
	
	if(colorState >= 1)
	{
		if(colorState==2)
		{
			toggleFrameVisibility( 2, true );
			toggleFrame( 4 );
			toggleButtons( 2 );
			bnlLogoFade.alphaBlend = 255;
			bnlResizeFade.alphaBlend = 255;
		}
		toggleSkinTheme();
	}

	
}

function onCloseMain() {
	theme.savePreference("exitView", "true");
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


function onChangeMainPlayerState()
{
	if (player)
	{
		switch (player.playState){

			case 2:
					
				break;
			case 3: 	//playing
				if(player.currentMedia.ImageSourceWidth>0)
				{
					btnVidResize.enabled = true;
					btnZoom.enabled = true;
					vidSub.visible = true;
					checkSnapStatus();
					vidStatus = true;
					//showSliders();
					vidBack.alphaBlend = 0;
					vidBack.visible = false;
				}
				else
				{
					vidStatus = false;
					vidBack.visible = true;
					vidBack.alphaBlendTo(255,500);
					view.width = view.minWidth;
					view.height = view.minHeight;
					btnVidResize.enabled = false;
					btnZoom.enabled = false;
					vidSub.visible = false;
				}
				
				//metadata2.value = metadata.value
				break;
			case 8:
				return;
				break;
			}
		}

	if (!player.controls.isAvailable("Stop"))
	{
		view.width = view.minWidth;
		view.height = view.minHeight;
		btnVidResize.enabled = false;
		btnZoom.enabled = false;
		vidSub.visible = false;
		vidStatus = false;
		vidBack.visible = true;
		vidBack.alphaBlendTo(255,500);

		timeText.value = "00:00";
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

    time4.left = -( seconds % 10 ) * 9;

    seconds = seconds - ( seconds % 10);
    time3.left = -( ( seconds % 60 ) / 10 ) * 9;

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;
    time2.left = -( seconds % 10 ) * 12;

    seconds = seconds - ( seconds % 10 );
    time1.left = - ( ( seconds % 60 ) / 10 ) * 8;		//  ( ( seconds % 60 ) / 10 )	// skips to 60 minute format

    seconds = seconds - ( seconds % 60 );					// skips to hourly format.. 
    seconds = seconds / 60;
    time6.left = -( seconds % 10 ) * 12;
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
			//metadata2.visible = false;
			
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
			
			metaString = "";

			if(author != "")
			{
				metaString+=author + " - ";
			}
			else
			{
			//	metaString+="Video "
			}
			
			metaString +=name;// + " / " + playlist;
			//metaString = status + " - " + author + " - " + name + " / " + playlist;
			
			metadata.value = metaString;
			
			metadata.scrolling = (metadata.textWidth>metadata.width);
			
			//metadata2.value = metadata.value;
			//metadata2.scrolling = (metadata.textWidth>metadata.width);
			
			//metadata2.visible = true;
	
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
			
			metaString += name;// + " / " + playlist;
			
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

	//updateMainMetaData();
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

	timeText.value = seekString;

}



function fixSeek()
{
	if(player.controls.currentPosition==0||player.currentPlaylist.count==0)
	{
		timeText.value = "00:00";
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


// video settings

function onLoadVid(){
//	theme.savePreference("vidRemoteViewer", "false");
//	checkSnapStatus();
//	onChangeVidPlayerState();
	updateZoomToolTip();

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



function onVidSetSize()
{
	theme.savepreference( "videoWidth", view.width );
	theme.savepreference( "videoHeight", view.height );
	theme.savePreference("vidSnapper" , "false");
	btnZoom.upToolTip = vidSetTip.toolTip;
	mediacenter.videoZoom = 50;
}

function onVideoZoom()
{
	//if(lockProxTrigger) return;
		
	if (!player.controls.isAvailable("Stop"))return;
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

	view.width = viewWidth + vidxOffset;
	view.height = viewHeight + vidyOffset;
}

function checkSnapStatus()
{
	if(player.openState!=13) return;
	if("false"==theme.loadPreference("vidSnapper"))
	{
		loadVidSize();
	}
	else
	{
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
		view.width = 399;
		view.height = 300;
			
	}

}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-75,speed);
		
		vidDrawerFrame.visible = true;
		btnVidDrawer.down = true;
	//	btnVidDrawer.downImage = "vid_drawer_do1.png";
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-150,speed);
		
	//	btnVidDrawer.downImage = "vid_drawer_do.png";
		drawerStatus = !drawerStatus;
	}
}


function openMediaFile( media )
{
	if(media=='file')media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if(media)
	{
	//	theme.savePreference('searchPl','false');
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



function onLoadRemote()
{
	theme.savePreference( 'vidRemoteViewer', "true" );
}

function onCloseRemote()
{
	// reserved...
}
