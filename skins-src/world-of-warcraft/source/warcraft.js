/*
	The Skins Factory
	http://www.theskinsfactory.com
	info@theskinsfactory.com
	
	World of Warcraft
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

//	loadSoundPref();

	theme.savePreference("exitView", "false");

//	setTimeStatus();

	onChangeMainPlayerState();
	updateMetadata('status');

	htcpSetTimerStatus();
	htcpSetTimer();
	htcpSetID();

	htcpStartup();
	htcpMain();
/*
	onLoadVis();
	
	try
	{
		drawSeekDigits2( player.currentMedia.duration );
	}
	catch(err)
	{
		// will fail if there's no media in playlist... 
	}
	*/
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
		time.value = "00:00";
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

	frame = 18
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

function drawSeekDigits2( seconds )
{
	if(player.currentPlaylist.count==0) return;

   //seconds = player.currentMedia.duration - seconds;

	frame = 8
    seconds = seconds - seconds % 1;

    dTime4.left = -( seconds % 10 ) * frame;

    seconds = seconds - ( seconds % 10);
    dTime3.left = -( ( seconds % 60 ) / 10 ) * frame;

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;
    dTime2.left = -( seconds % 10 ) * frame;

    seconds = seconds - ( seconds % 10 );
    dTime1.left = -( seconds / 10 ) * frame;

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

// reworked metadata
function updateMetadata(type)
{
	try
	{
		if("status"==type){
			if(player.openState!=13)
			{
				metadata.value = "Waiting...";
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

//	screenTrackTime.value = seekString;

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
		//btnShuffle.downImage = "pl_shuff_hov.png";
	}else{
		btnShuffle.down = false;
		//btnShuffle.downImage = "pl_shuff_do.png";
	}

	if(player.settings.getMode('loop'))
	{
		btnRepeat.down = true;
		//btnRepeat.downImage = "pl_rep_hov.png";
	}else{
		btnRepeat.down = false;
		//btnRepeat.downImage = "pl_rep_do.png";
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
    All scripts are Copyright © 2004. The Skins Factory, Inc. All Rights Reserved.
    Private use only. Sale, duplication, or other transfer of this material is strictly prohibited. 
*/

function colorPlayer()
{
	theme.savePreference('htcpTimerStatus', 'true' );
	htcpMain();
	theme.savePreference('htcpTimerStatus',"false");
}

function blendFrameFast(win, num, blend)
{
	for(x=1; x<9; x++)
	{
		eval( win + x + "_" + num + ".alphaBlend = '" + blend + "';" );
	}
}

function blendFrameSlow(win, num, blend, speed)
{
	for(x=1; x<9; x++)
	{
		eval( win + x + "_" + num + ".alphaBlendTo(" + blend + "," + speed + ");" );
	}
}

// disabled for this version

function htcpSetMsg()
{
	var val = theme.loadPreference('htcpMsg');
	if(val=='--')
	{
		theme.savePreference('htcpMsg','true');
	}
}

function htcpMsgToggle()
{
	if("true"==theme.loadPreference("htcpMsg")){
		theme.savePreference('htcpMsg', "false" );
		msgButton.down = true;
	}
	else
	{
		theme.savePreference('htcpMsg', "true" );
		msgButton.down = false;
	}
}


function htcpSetTimerStatus()
{
	var val = theme.loadPreference('htcpTimerStatus');
	if(val=='--')
	{
		theme.savePreference('htcpTimerStatus',"false");
	}
}

function htcpSetTimer()
{
	var val = theme.loadPreference('htcpTimer');
	if(val=='--')
	{
		theme.savePreference('htcpTimer',700);
	}
}

function htcpSetID()
{
	var val = theme.loadPreference('htcpID');
	if(val=='--')
	{
		theme.savePreference('htcpID','2');
	}
}

function htcpTimerPause()
{
	if("true"==theme.loadPreference("htcpTimerStatus")){
		theme.savePreference('htcpTimerStatus', "false" );
		htcpValue.value = htcpPause.toolTip;
        htcpAdjust.toolTip = htcp2.toolTip;
		htcpAdjust.enabled = false;
	}
	else
	{
		theme.savePreference('htcpTimerStatus', "true" );
		htcpAdjust.enabled = true;
        htcpSliderUpdate();
        htcpAdjust.toolTip = htcp1.toolTip;
	}
}

// main vars

var mainStatus = 1;
var htcpStatus = 0;

function htcpStartup()
{
	var mainColor = theme.loadPreference('htcpID');

	if(mainColor==1)
	{
		mainBack2.alphaBlend = 255;
		mainStatus = 1;
		htcpStatus = 0;
		metadata.foregroundColor = "#E7B91D";
	}
	else if(mainColor==2)
	{
		mainBack2.alphaBlend = 0;
		mainStatus = 2;
		htcpStatus = 1;
		metadata.foregroundColor = "#E7B91D";
	}

	
	htcpMain();
	theme.savePreference('htcpTimerStatus', 'true' );
}

// build array..
var index = 0;
var mainButtons = new Array()
	mainButtons[index++] = "btnTop.image='m_top_no";
	mainButtons[index++] = "btnTop.hoverImage='m_top_hov";
	mainButtons[index++] = "btnTop.downImage='m_top_do";
	mainButtons[index++] = "btnLeft.image='m_left_no";
	mainButtons[index++] = "btnLeft.hoverImage='m_left_hov";
	mainButtons[index++] = "btnLeft.downImage='m_left_do";
	mainButtons[index++] = "btnRight.image='m_right_no";
	mainButtons[index++] = "btnRight.hoverImage='m_right_hov";
	mainButtons[index++] = "btnRight.downImage='m_right_do";
	mainButtons[index++] = "btnTransport.image='m_trans_no";
	mainButtons[index++] = "btnTransport.hoverImage='m_trans_hov";
	mainButtons[index++] = "btnTransport.downImage='m_trans_do";
	mainButtons[index++] = "btnTransport.disabledImage='m_trans_dis";
	mainButtons[index++] = "btnColor.image='m_color_no";
	mainButtons[index++] = "btnColor.hoverImage='m_color_hov";
	mainButtons[index++] = "btnColor.downImage='m_color_do";
	mainButtons[index++] = "volume.image='volume";
	mainButtons[index++] = "seek.image='seek";
	mainButtons[index++] = "btnPause.image='m_pause_no";
	mainButtons[index++] = "btnPause.hoverImage='m_pause_hov";
	mainButtons[index++] = "btnPause.downImage='m_pause_do";


function new_htcpMainButtons(color)
{
	for(x=0 ; x<mainButtons.length; x++)
	{
		eval(mainButtons[x] + "_" + color + ".png'")
	}
}

function htcpMain()
{
	var mainTimer = theme.loadPreference('htcpTimer');

	if("true"==theme.loadPreference('htcpTimerStatus'))
	{
	
		// hide the buttons
		//mainScreenButtons.visible = false;
	
		if(mainStatus==1&&htcpStatus==0)
		{
			mainBack2.alphaBlendTo(255,mainTimer);
			mainStatus++
			theme.savePreference('htcpID','1');
			
			new_htcpMainButtons(2)

			metadata.foregroundColor = "#E7B91D"; // gold body
		}
		else if(mainStatus==2&&htcpStatus==1)
		{
			mainBack2.alphaBlendTo(0,mainTimer);
			mainStatus = 1;
			theme.savePreference('htcpID','2');
			
			new_htcpMainButtons(1)
			//mainBack2.alphaBlend = 0;
			
			metadata.foregroundColor = "#E7B91D";	// bronze body
		}

		
//		var viewTimer = theme.loadPreference('htcpViewTimer');
//		view.timerInterval = (Math.round(viewTimer)) + (Math.round(mainTimer));

	}
}

function htcpCheck()
{
	htcpStatus++

	if(htcpStatus==2)
	{
		htcpStatus = 0;
	}

	// show the buttons
	//mainScreenButtons.visible = true;
}

var index = 0;
var eqButtons = new Array()
	eqButtons[index++] = "eqSet.image='eq_set_no";
	eqButtons[index++] = "eqSet.hoverImage='eq_set_hov";
	eqButtons[index++] = "eqSet.downImage='eq_set_do";
	eqButtons[index++] = "btnSpeaker.image='eq_speaker_no";
	eqButtons[index++] = "btnSpeaker.hoverImage='eq_speaker_hov";
	eqButtons[index++] = "btnSpeaker.downImage='eq_speaker_do";
	eqButtons[index++] = "btnSrs.image='eq_srs_no";
	eqButtons[index++] = "btnSrs.hoverImage='eq_srs_hov";
	eqButtons[index++] = "btnSrs.downImage='eq_srs_do";
	eqButtons[index++] = "wowEffect.thumbImage='eq_thumb";
	eqButtons[index++] = "truBass.thumbImage='eq_thumb";
	eqButtons[index++] = "balance.thumbImage='eq_thumb";
	eqButtons[index++] = "btnLabelWowEffect.image='wow_text";
	eqButtons[index++] = "btnLabelTruBass.image='trubass_text";
	

function new_htcpEqButtons(color)
{
	for(x=0; x<eqButtons.length; x++)
	{
		eval(eqButtons[x] + "_" + color + ".png'");
	}
}


function new_htpcEqSliders(color)
{
	for(x=1; x<=10; x++)
	{
		eval("eq" + x + ".thumbImage='eq_thumb_" + color + ".png'");
	}
}

var eqStatus = 1;

function htcpStartupEq()
{

	
	var htcpAlpha = theme.loadPreference('htcpID');
	//var winColor = theme.loadPreference('winAlpha');
	var winColor = 255

	if(htcpAlpha==1)
	{
		//blendFrameFast('eq',2,winColor);
		eqBack2.alphaBlend = 255;
		
		eqStatus = 0;
		
	}
	else if(htcpAlpha==2)
	{
		//blendFrameFast('eq',2,255);
		//blendFrameFast('eq',3,winColor);
		eqBack2.alphaBlend = 0;
		
		eqStatus = 1;
	}

	htcpEq();
}

function htcpEq()
{

	var winTimer = theme.loadPreference('htcpTimer');
	var htcpAlpha = theme.loadPreference('htcpID');
	
	if(htcpAlpha==1&&eqStatus==0)
	{
		//blendFrameSlow('eq',2,255,winTimer);
		eqBack2.alphaBlendTo(255,winTimer);
		new_htcpEqButtons(2)
		new_htpcEqSliders(2)

		eqStatus++;
	}
	else if(htcpAlpha==2&&eqStatus==1)
	{
		//blendFrameSlow('eq',2,255,winTimer);
		eqBack2.alphaBlendTo(0,winTimer);
		new_htcpEqButtons(1)
		new_htpcEqSliders(1)

		eqStatus = 0;
	}


}

var index = 0;
var plButtons = new Array();
	plButtons[index++] = "plSet.image='pl_set_no";
	plButtons[index++] = "plSet.hoverImage='pl_set_hov";
	plButtons[index++] = "plSet.downImage='pl_set_do";
	plButtons[index++] = "btnPlClose.image='pl_close_no";
	plButtons[index++] = "btnPlClose.hoverImage='pl_close_hov";
	plButtons[index++] = "btnPlClose.downImage='pl_close_do";
	plButtons[index++] = "btnPlSearch.image='pl_search_no";
	plButtons[index++] = "btnPlSearch.hoverImage='pl_search_hov";
	plButtons[index++] = "btnPlSearch.downImage='pl_search_do";
	

function new_htcpPlButtons(color)
{
	for(x=0; x<plButtons.length; x++)
	{
		eval(plButtons[x] + "_" + color + ".png'");
	}
}

function setPlColor1()
{
	playlist1.backgroundColor = "#2e2e2e";
	playlist1.foregroundcolor = "#000000";
	playlist1.itemPlayingColor = "#000000";
	playlist1.itemPlayingBackgroundColor = "#e7b91d";
	playlist1.disabledItemColor = "#666666";
	playlist1.statusTextColor = "#fec017";
	// break;
	playlist1.statusColor="#000000";
	//break;
	playlist1.itemSelectedBackgroundColor = "#335F90";
	playlist1.itemSelectedColor = "#ffffff";
	playlist1.itemSelectedBackgroundFocusLostColor = "#437CBC"
	playlist1.itemSelectedFocusLostColor = "#ffffff";
	
//	plNameText.foregroundColor = "#0046aa";
//	plCountText.foregroundColor = "#0046aa";


	// format playlist2
	playlist2.backgroundColor = "#2e2e2e";
	playlist2.foregroundcolor = "#000000";
	playlist2.itemPlayingColor = "#000000";
	playlist2.itemPlayingBackgroundColor = "#e7b91d";
	playlist2.disabledItemColor = "#666666";
	playlist2.statusTextColor = "#fec017";
	// break;
	playlist2.statusColor="#000000";
	//break;
	playlist2.itemSelectedBackgroundColor = "#335F90";
	playlist2.itemSelectedColor = "#ffffff";
	playlist2.itemSelectedBackgroundFocusLostColor = "#437CBC"
	playlist2.itemSelectedFocusLostColor = "#ffffff";


}

function setPlColor2()
{
	playlist1.backgroundColor = "#2e2e2e";
	playlist1.foregroundcolor = "#242832";
	playlist1.itemPlayingColor = "#ffffff";
	playlist1.itemPlayingBackgroundColor = "#242832";
	playlist1.disabledItemColor = "#666666";
	playlist1.statusTextColor = "#fec017";
	// break;
	playlist1.statusColor="#000000";
	//break;
	playlist1.itemSelectedBackgroundColor = "#8f939f";
	playlist1.itemSelectedColor = "#ffffff";
	playlist1.itemSelectedBackgroundFocusLostColor = "#8f939f"
	playlist1.itemSelectedFocusLostColor = "#ffffff";
	
	plNameText.foregroundColor = "#242832";
	plCountText.foregroundColor = "#242832";

	// format playlist2
	playlist2.backgroundColor = "#2e2e2e";
	playlist2.foregroundcolor = "#242832";
	playlist2.itemPlayingColor = "#ffffff";
	playlist2.itemPlayingBackgroundColor = "#242832";
	playlist2.disabledItemColor = "#666666";
	playlist2.statusTextColor = "#fec017";
	// break;
	playlist2.statusColor="#000000";
	//break;
	playlist2.itemSelectedBackgroundColor = "#8f939f";
	playlist2.itemSelectedColor = "#ffffff";
	playlist2.itemSelectedBackgroundFocusLostColor = "#8f939f"
	playlist2.itemSelectedFocusLostColor = "#ffffff";

}

var plStatus = 1;

function htcpStartupPl()
{
	var htcpAlpha = theme.loadPreference('htcpID');
	//var winColor = theme.loadPreference('winAlpha');
	var winColor = 255

	if(htcpAlpha==1)
	{
		blendFrameFast('pl',2,winColor);
		plStatus = 0;

	}
	else if(htcpAlpha==2)
	{
		blendFrameFast('pl',2,0);
	//	blendFrameFast('pl',3,winColor);
		plStatus = 1;
		
	}
	
	setPlColor1();
	htcpPl();
}

function htcpPl()
{

	var winTimer = theme.loadPreference('htcpTimer');
	var htcpAlpha = theme.loadPreference('htcpID');

	if(htcpAlpha==1&&plStatus==0)
	{
		blendFrameSlow('pl',2,255,winTimer);
		plStatus++;
		/*
		plListBox1.backgroundColor="#ffffff";
		plListBox1.foregroundColor="#242832";
		plSearchEdit.foregroundColor="#242832";
		
		plListBox2.backgroundColor="#ffffff";
		plListBox2.foregroundColor="#242832";

		plCopySub.backgroundColor = "#383C46";
		plCopyInfoText.foregroundColor = "#AEAEAE";
		txtRipMusic.foregroundColor = "#AEAEAE";
		txtAbortRip.foregroundColor = "#AEAEAE";
		txtRipMusic.hoverForegroundColor = "#ffffff";
		txtAbortRip.hoverForegroundColor = "#ffffff";
		
		txtRipMusic.disabledForegroundColor = "#525867";
		txtAbortRip.disabledForegroundColor = "#525867";
*/
		new_htcpPlButtons(2);
	//	setPlColor2();
	}
	else if(htcpAlpha==2&&plStatus==1)
	{
	//	blendFrameFast('pl',2,255);
		blendFrameSlow('pl',2,0,winTimer);
		plStatus = 0
		/*
		plListBox1.backgroundColor="#e8f2fd";
		plListBox1.foregroundColor="#00289a";
		plSearchEdit.foregroundColor="#00289a";
		
		plListBox2.backgroundColor="#e8f2fd";
		plListBox2.foregroundColor="#00289a";

		plCopySub.backgroundColor = "#0045aa";
		plCopyInfoText.foregroundColor = "#DFE8F4";
		txtRipMusic.foregroundColor = "#DFE8F4";
		txtAbortRip.foregroundColor = "#DFE8F4";
		txtRipMusic.hoverForegroundColor = "#ffffff";
		txtAbortRip.hoverForegroundColor = "#ffffff";

		txtRipMusic.disabledForegroundColor = "#0056D7";
		txtAbortRip.disabledForegroundColor = "#0056D7";
*/
		new_htcpPlButtons(1);
	//	setPlColor1();
	}

}

var index = 0;
var visButtons = new Array()
	visButtons[index++] = "btnVisClose.image='pl_close_no";
	visButtons[index++] = "btnVisClose.hoverImage='pl_close_hov";
	visButtons[index++] = "btnVisClose.downImage='pl_close_do";
	visButtons[index++] = "visSet.image='vis_set_no";
	visButtons[index++] = "visSet.hoverImage='vis_set_hov";
	visButtons[index++] = "visSet.downImage='vis_set_do";
	

function new_htcpVisButtons(color)
{
	for(x=0; x<visButtons.length; x++)
	{
		eval(visButtons[x] + "_" + color + ".png'");
	}
}


var visStatus = 1;

function htcpStartupVis()
{

	
	var htcpAlpha = theme.loadPreference('htcpID');
	//var winColor = theme.loadPreference('winAlpha');
	var winColor = 255

	if(htcpAlpha==1)
	{
		//blendFrameFast('eq',2,winColor);
		blendFrameFast('vis',2,winColor);
		
		visStatus = 0;
		
	}
	else if(htcpAlpha==2)
	{
		//blendFrameFast('eq',2,255);
		//blendFrameFast('eq',3,winColor);
		blendFrameFast('vis',2,0);
		
		visStatus = 1;
	}

	htcpVis();
}

function htcpVis()
{

	var winTimer = theme.loadPreference('htcpTimer');
	var htcpAlpha = theme.loadPreference('htcpID');
	
	if(htcpAlpha==1&&visStatus==0)
	{
		//blendFrameSlow('eq',2,255,winTimer);
		blendFrameSlow('vis',2,255,winTimer);
		new_htcpVisButtons(2)

		visStatus++;
	}
	else if(htcpAlpha==2&&visStatus==1)
	{
		//blendFrameSlow('eq',2,255,winTimer);
		blendFrameSlow('vis',2,0,winTimer);
		new_htcpVisButtons(1)

		visStatus = 0;
	}


}

var index = 0;
var vidButtons = new Array()
	vidButtons[index++] = "btnVidClose.image='pl_close_no";
	vidButtons[index++] = "btnVidClose.hoverImage='pl_close_hov";
	vidButtons[index++] = "btnVidClose.downImage='pl_close_do";
	vidButtons[index++] = "btnVidSet1.image='vid_set_no";
	vidButtons[index++] = "btnVidSet1.hoverImage='vid_set_hov";
	vidButtons[index++] = "btnVidSet1.downImage='vid_set_do";
	vidButtons[index++] = "btnHue.image='vid_hue_no";
	vidButtons[index++] = "btnHue.hoverImage='vid_hue_hov";
	vidButtons[index++] = "btnSaturation.image='vid_sat_no";
	vidButtons[index++] = "btnSaturation.hoverImage='vid_sat_hov";
	vidButtons[index++] = "btnContrast.image='vid_contrast_no";
	vidButtons[index++] = "btnContrast.hoverImage='vid_contrast_hov";
	vidButtons[index++] = "btnBrightness.image='vid_bright_no";
	vidButtons[index++] = "btnBrightness.hoverImage='vid_bright_hov";

function new_htcpVidButtons(color)
{
	for(x=0; x<vidButtons.length; x++)
	{
		eval(vidButtons[x] + "_" + color + ".png'");
	}
}

var vidStatus = 1;

function htcpStartupVid()
{

	var htcpAlpha = theme.loadPreference('htcpID');
	//var winColor = theme.loadPreference('winAlpha');
	var winColor = 255

	if(htcpAlpha==1)
	{
		blendFrameFast('vid',2,winColor);
		//vidBack2.alphaBlend = 255;
		vidStatus = 0;
		
	}
	else if(htcpAlpha==2)
	{
		blendFrameFast('vid',2,0);
		//blendFrameFast('vid',3,winColor);
		//vidBack3.alphaBlend = 255;
		vidStatus = 1;
	}
	
	htcpVid();
}

function htcpVid()
{

	var winTimer = theme.loadPreference('htcpTimer');
	var htcpAlpha = theme.loadPreference('htcpID');

	if(htcpAlpha==1&&vidStatus==0)
	{
		blendFrameSlow('vid',2,255,winTimer);
//		vidBack2.alphaBlendTo(255,winTimer);
		new_htcpVidButtons(2);
		vidStatus++;
	}
	else if(htcpAlpha==2&&vidStatus==1)
	{
		blendFrameSlow('vid',2,0,winTimer);
//		vidBack3.alphaBlendTo(255,winTimer);
		new_htcpVidButtons(1);
		vidStatus = 0;
	}

}

var index = 0;
var infoButtons = new Array()
	infoButtons[index++] = "btnInfoClose.image='pl_close_no";
	infoButtons[index++] = "btnInfoClose.hoverImage='pl_close_hov";
	infoButtons[index++] = "btnInfoClose.downImage='pl_close_do";
	

function new_htcpInfoButtons(color)
{
	for(x=0; x<infoButtons.length; x++)
	{
		eval(infoButtons[x] + "_" + color + ".png'");
	}
}


var infoStatus = 1;

function htcpStartupInfo()
{

	
	var htcpAlpha = theme.loadPreference('htcpID');
	//var winColor = theme.loadPreference('winAlpha');
	var winColor = 255

	if(htcpAlpha==1)
	{
		//blendFrameFast('eq',2,winColor);
		blendFrameFast('info',2,winColor);
		
		infoStatus = 0;
		
	}
	else if(htcpAlpha==2)
	{
		//blendFrameFast('eq',2,255);
		//blendFrameFast('eq',3,winColor);
		blendFrameFast('info',2,0);
		
		infoStatus = 1;
	}

	htcpInfo();
}

function htcpInfo()
{

	var winTimer = theme.loadPreference('htcpTimer');
	var htcpAlpha = theme.loadPreference('htcpID');
	
	if(htcpAlpha==1&&infoStatus==0)
	{
		//blendFrameSlow('eq',2,255,winTimer);
		blendFrameSlow('info',2,255,winTimer);
		new_htcpInfoButtons(2)

		infoStatus++;
	}
	else if(htcpAlpha==2&&infoStatus==1)
	{
		//blendFrameSlow('eq',2,255,winTimer);
		blendFrameSlow('info',2,0,winTimer);
		new_htcpInfoButtons(1)

		infoStatus = 0;
	}


}






/*
	EQ stuff
*/

function onLoadEq(){
	theme.savePreference( 'eqViewer', "true" );
	
	htcpStartupEq();

	setSpeaker();
	
	if(eq.enhancedAudio)
	{
		setSrsOn()
	}
	else
	{
		setSrsOff('0')
	}
	
/*	*/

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
	var htcpNum = theme.loadPreference('htcpID');
	if(htcpNum=="1")
	{
		htcpNum = 2;
	}else if(htcpNum=="2")
	{
		htcpNum = 1;
	}
	
	var speaker = eq.speakerSize;
	eval("speakerText.image='speaker_" + speaker + "_" + htcpNum + ".png'");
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
	truBass.visible = wowEffect.visible = true;
//	btnLabelSRS.alphaBlendTo(255,300);
	btnSrs.down = true;
	wowEffect.cursor = "hand";
	truBass.cursor = "hand";
}

function setSrsOff(speed)
{
	eq.enhancedAudio = false;
//	SrsSpeaker.foregroundColor = "#5B87B9";
	speakerText.alphaBlendTo(70,speed);
	btnLabelTruBass.alphaBlendTo(100,speed);
	btnLabelWowEffect.alphaBlendTo(100,speed);
//	btnLabelSRS.alphaBlendTo(100,speed);
	truBass.visible = wowEffect.visible = false;
	btnSrs.down = false;
	wowEffect.cursor = "system";
	truBass.cursor = "system";
}

/*
	playlist window load & exit
*/

function onLoadPl()
{
	theme.savePreference( 'plViewer', "true" );

	autoSizeView('plWidth','plHeight');

	if(view.height > 540) view.height = 540; // fix a lisbox issue.. 

	var index = 0;

	playlist1.setColumnResizeMode( index++, "AutosizeData" );
    playlist1.setColumnResizeMode( index++, "Stretches" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
    playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
	playlist1.setColumnResizeMode( index++, "AutosizeHeader" );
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

	htcpStartupPl()

	theme.savePreference('albumArt','true');
	theme.savePreference('loadList','false');
	theme.savePreference('searchPl','false');

	fillListBox();
	resizeListBox();

//	updateAlbumArt();
//	btnAlbumArt.down = true;
}

function onClosePl()
{
	saveViewSize('plWidth','plHeight');
}

function updateAlbumArt()
{

	if('true'==theme.loadPreference('albumArt'))
	{
		//plAlbumArt.visible = true;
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
	catch(err)
	{
		// handle this... 
		resizeListBox();		
	}
	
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


function comparePlaylists()
{
	//return;
	
//	var currentList = theme.loadPreference('nList');

	if((plListBox1.selectedItem==0)&&'false'==theme.loadPreference('searchPl')&&plNamer())
	{

		playlist1.playlist = player.newPlaylist("", "");
		theme.savePreference('refreshPl','true');
		//playlist1.playlist = player.currentPlaylist;
/*
		//player.currentPlaylist.Name = selectList;
		var currentListPl = player.currentPlaylist.Name;
		var lbCurrentItem
		var npList = player.playlistCollection.getByName( currentListPl );

		if (npList.count > 0)
		{
			lbCurrentItem = npList.item(0);
			playlist1.playlist = lbCurrentItem;
			
		}
	*/

	}
}

function plNamer()
{
//	var plName1 = player.currentPlaylist.Name;
//	theme.savePreference('plCompName', plName1);
	
	var plName1 = theme.loadPreference('plCompName');
	var plName2 = player.currentPlaylist.Name;
	
	return (plName1!=plName2);
}

function onPlTimer()
{
	if('true'==theme.loadPreference('refreshPl')&&'false'==theme.loadPreference('searchPl'))
	{
		
		lbCurrentItem = player.currentPlaylist;
		playlist1.playlist = lbCurrentItem;
		theme.savePreference('refreshPl','false');

		var plName1 = player.currentPlaylist.Name;
		theme.savePreference('plCompName', plName1);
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
		// some modifications to the now playing list...

	//	currentList = player.currentPlaylist.Name
		theme.savePreference('searchPl','false');

		if('true'==theme.loadPreference('loadList'))
		{
			theme.savePreference('nList', "Open File" );
		}
	
		player.URL = media;

//		var fileList = player.playlistCollection.getByName( 'Open File' );
		//fileList.insertItem(0, media)
		 
		player.controls.play();

	//	fileList.insertItem(1, media);
		
	//	plListBox1.selectedItem = 0;
	}
}

function updatePlInfo(type)
{
	var plList;
	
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

	var selectedIndex = plListBox1.selectedItem
	var currentList = "";
	
	if(playlist1.visible)
	{
		currentList = plListBox1.getItem(selectedIndex);
	}
	else if(playlist2.visible)
	{
		currentList = "CD Drive"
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
	}
	else
	{
		playlist1.visible = true
		playlist2.visible = false;
		plListBox1.visible = true;
		plListBox2.visible = false;
		
		plLibText.value = locPlMl.value
		
		plCopyListStatus = !plCopyListStatus;
		
		updatePlInfo();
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
	visuals window load & exit
*/

function onLoadVis(){
	theme.savePreference( 'visViewer', "true" );

	visEffects.currentEffectType = mediacenter.effectType;
	visEffects.currentPreset = mediacenter.effectPreset;

	autoSizeView('visWidth','visHeight');

	htcpStartupVis();
	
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
	
	htcpStartupVid();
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

	view.width = viewWidth + 81;
	view.height = viewHeight + 183;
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
		view.width = 347;
		view.height = 374;
		
	}

}

var drawerStatus = false;

function toggleVidDrawer(speed){
	if(!drawerStatus){
		vidDrawer.moveTo(0,view.height-120,speed);
		
		vidDrawerFrame.visible = true;
		btnVidDrawer.down = true;
		//btnVidDrawer.downImage = "vid_drawer_do1.png";
		drawerStatus = !drawerStatus;
	}else{
		vidDrawer.moveTo(0,view.height-240,speed);
		
		//btnVidDrawer.downImage = "vid_drawer_do.png";
		drawerStatus = !drawerStatus;
	}
}

function checkVidDrawer(){
	drawerStatus = drawerStatus;
	vidDrawerFrame.visible = drawerStatus;
}

/*
	imode
*/


function onLoadInfo()
{
	theme.savePreference( 'infoViewer', "true" );
	view.width = view.minWidth;
	view.height = view.minHeight;
	
	htcpStartupInfo();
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
			link1.visible = link2.visible = link3.visible = link4.visible = link5.visible = false;
			break;
		case 1:
			infoMode = 1;	// story
			navGo = 1;
			navLimit = 2;
			infoNavNext();

			break;
		case 2:
			infoMode = 2;	// awards
			navGo = 1;
			navLimit = 3;
			infoNavNext();
			
			break;
		case 3:
			infoMode = 3;	// screenshots
			navGo = 1;
			navLimit = 10;
			infoNavNext();
			
			break;
		case 4:
			infoMode = 4;	// links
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

	link1.visible = link2.visible = link3.visible = link4.visible = false;
}

function infoNavPrev(){
	infoSub.alphaBlend = 50;
	infoSub.backgroundImage = "c_sub_" + infoMode + "_" + navGo + ".jpg";
	navCheck();

	link1.visible = link2.visible = link3.visible = link4.visible = false;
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

	if(infoMode==1&&navGo==2&&infoSub.alphaBlend==255)link1.visible = true;
	if(infoMode==2&&navGo==1&&infoSub.alphaBlend==255)link2.visible = true;
	if(infoMode==2&&navGo==2&&infoSub.alphaBlend==255)link3.visible = true;
	if(infoMode==2&&navGo==3&&infoSub.alphaBlend==255)link4.visible = true;
	if(infoMode==4&&navGo==1&&infoSub.alphaBlend==255)link5.visible = true;

	if(infoSub.alphaBlend==0)return;
	menuBack.backgroundImage = infoSub.backgroundImage;

}


