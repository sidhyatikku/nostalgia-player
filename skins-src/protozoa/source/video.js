function AllowResizeVideo()
{
    mediacenter.videoStretchToFit=true;
    mediacenter.videoShrinkToFit=true; 
    return;
}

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


var g_fExpectingSizeChange  = false;
var g_fUserHasSized         = false;

function SnapToVideo()
{
    if( (!g_fUserHasSized && mediacenter.videoStretchToFit) || !mediacenter.videoStretchToFit)
    {
        var zoom = mediacenter.videoStretchToFit ? 100 : mediacenter.videoZoom;
        var x = (player.currentMedia.imageSourceWidth * (zoom / 100.0));
        var y = (player.currentMedia.imageSourceHeight * (zoom / 100.0));

        g_fExpectingSizeChange = true;
        view.width = x + 37;
        view.height = y + 42;
        g_fExpectingSizeChange = false;
    }
    else
    {
        view.height= player.currentMedia.imageSourceHeight + 42;
        view.width= player.currentMedia.imageSourceWidth + 37;
    }

    vidinfo.value = "Zoom: " + mediacenter.videoZoom + "%";
}


function videoend()	{
  viswin.visible = true;
  vidwin.visible = false;
  SnaptoVideo();
}

function videostart()	{
  viswin.visible = ((player.playstate == psPlaying || player.playstate == psPaused) && (!(player.currentMedia.ImageSourceWidth > 0)));
  vidwin.visible = ((player.playstate != psStopped) && (player.currentMedia.ImageSourceWidth > 0));
  SnaptoVideo();
}
