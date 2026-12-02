var g_visState = "0";
var g_vswitch=0;


function skin_init() {
	if (theme.loadPreference("plViewer")=="true")theme.openView( 'viewPL' );
	if (theme.loadPreference("videoViewer")=="true")theme.openView( 'viewVid' );
	if (theme.loadPreference("visViewer")=="true")theme.openView( 'viewEffects' );
	if (theme.loadPreference("EQViewer")=="true")theme.openView( 'viewEQ' );
	if (theme.loadPreference("webViewer")=="true")theme.openView( 'links' );
	
}

function skin_exit() {

}




function openFile(){
	var media = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA');
	if (media) {
		player.URL = media;
		player.controls.play();
	}
}

function UpdateMetadata()
{	
    metadata.value =
        player.currentmedia.getiteminfo("author");
    if(metadata.value != "")
    {
        metadata.value += " -- ";
    }

    	
    
    metadata.value += player.currentmedia.name;
    metadata.scrolling = (metadata.textWidth>metadata.width);

    checkVideoPlayerState();
}
var g_vswitch;
function checkVideoPlayerState(){
	if (player){
		if (player.playState==3){
			if(player.currentMedia.ImageSourceWidth>0){
					g_vswitch=1;
					theme.openView('viewVid');
					
			}
				
		}
		
	}
		

}
	
function closevid(){
if (g_vswitch==1)
	player.controls.stop();g_vswitch=0;

}

// pl stuff
function loadPlPrefs(){
	theme.savePreference( 'plViewer', "true" );
    var dwScale = theme.loadPreference( "PlaylistWidth" );

    if( "--" != dwScale )
    {
        viewPL.width = dwScale;
    }
    dwScale = theme.loadpreference( "PlaylistHeight" );

    if( "--" != dwScale )
    {
        viewPL.height = dwScale;
    }

    plFrame.setColumnResizeMode( 0, "stretches" );
    plFrame.setColumnResizeMode( 1, "autosizedata" );
    plFrame.setColumnResizeMode( 2, "autosizedata" );
    plFrame.setColumnResizeMode( 3, "autosizedata" );
}

function savePlPrefs(){
    theme.savepreference( "PlaylistWidth", viewPL.width );
    theme.savepreference( "PlaylistHeight", viewPL.height );
}

// vid stuff
function loadVidPrefs(){
	theme.savePreference( 'videoViewer', "true" );
    var vScale = theme.loadPreference( "VidWidth" );

    if( "--" != vScale )
    {
        viewVid.width = vScale;
    }
    vScale = theme.loadpreference( "VidHeight" );

    if( "--" != vScale )
    {
        viewVid.height = vScale;
    }

    vidFrame.setColumnResizeMode( 0, "stretches" );
    vidFrame.setColumnResizeMode( 1, "autosizedata" );
    vidFrame.setColumnResizeMode( 2, "autosizedata" );
    vidFrame.setColumnResizeMode( 3, "autosizedata" );
}

function saveVidPrefs(){
    theme.savepreference( "visWidth", viewVid.width );
    theme.savepreference( "visHeight", viewVid.height );
}

//effects stuff
function loadVisPrefs(){
	theme.savePreference( 'visViewer', "true" );
    var vScale = theme.loadPreference( "visWidth" );

    if( "--" != vScale )
    {
        viewEffects.width = vScale;
    }
    vScale = theme.loadpreference( "visHeight" );

    if( "--" != vScale )
    {
        viewEffects.height = vScale;
    }

    visFrame.setColumnResizeMode( 0, "stretches" );
    visFrame.setColumnResizeMode( 1, "autosizedata" );
    visFrame.setColumnResizeMode( 2, "autosizedata" );
    visFrame.setColumnResizeMode( 3, "autosizedata" );
}

function saveVisPrefs(){
    theme.savepreference( "visWidth", viewEffects.width );
    theme.savepreference( "visHeight", viewEffects.height );
}

function setEqBand(band, value) {
	eq.gainLevels(band) = value;
}

function setEqPreset(dir) {
	if(dir) eq.nextPreset(); else eq.previousPreset();
}


