var vidIsRunning="false"

function Init()
{
	VidVis();
}

function VisVis()
{
    bigvis.visible =
        (player.playstate == psPlaying ||
         player.playstate == psPaused);
	video.visible = false;
}

function VidVis()
{
	if(player.currentMedia.ImageSourceWidth>0 &&
	   (player.playstate == psPlaying ||
            player.playstate == psPaused) )
	{
		vid.visible = true;
		video.visible = true;
		bigvis.visible = false;
		vm.down = true;
	}
	else
	{
		video.visible = false;
		VisVis();
	}
}

function VidSwitch()
{
	if(player.currentMedia.ImageSourceWidth>0 &&
	   (player.playstate == psPlaying ||
            player.playstate == psPaused) )
	{
		theme.CurrentViewId = "normal";
		VidVis();
	}
}

function slide()
{
	brib.down = false;
	bri.visible = false;
	conb.down = false;
	con.visible = false;
	hueb.down = false;
	hue.visible = false;
	satb.down = false;
	sat.visible = false;
	visswitchb.down = false;
	visswitch.visible = false;
}

function vidmodebut()
{
	if(player.currentMedia.ImageSourceWidth>0 &&
	   (player.playstate == psPlaying ||
            player.playstate == psPaused) )
	{
		nmsm.enabled = false;
		nmmm.enabled = false;
	}
	else
	{
		nmsm.enabled = true;
		nmmm.enabled = true;
	}
}

function VidOpen()
{
    if(player.OpenState == osMediaOpen)
    {
        vidIsRunning =
            (player.currentMedia.ImageSourceWidth>0);
    }
}

function VidSwitchII()
{
	VidOpen();
	if(vidIsRunning)
	{
		VidSwitch();
	}
}