// BEGIN TDK Script

var rippleStatus = 0;
var vidIsPlaying = false;
var playlistStatus = 1;
var eqTop = 0, eqLeft = 0;
var videoWinOpen = false, theviddrawerisOpen=false;
var visOn = true;
var eqStatus = infoStatus = plStatus = false;


function decVol() {
	volumeSet = player.settings.volume;

	if (volumeSet > 7) {
		vol_plus.enabled=true;
		vol_minus.enabled=true;
		volumeSet-=7;
	} else {
		vol_plus.enabled=true;
		vol_minus.enabled=false;
		volumeSet=0;
	}

	player.settings.volume = volumeSet;
	player.settings.mute = false;
	vol_mute.down=false;
}

function incVol() {
	volumeSet = player.settings.volume;

	if (volumeSet < 93) {
		vol_plus.enabled=true;
		vol_minus.enabled=true;
		volumeSet+=7;
	} else {
		vol_plus.enabled=false;
		vol_minus.enabled=true;
		volumeSet=100;
	}

	player.settings.volume = volumeSet;
	player.settings.mute = false;
	vol_mute.down=false;
}

function mute() {
player.settings.mute = !player.settings.mute;
}
function chkDecVol() {
return !(player.settings.volume == 0);
}
function chkIncVol() {
return !(player.settings.volume == 100);
}

function toggleRipple() {
	rippleStatus++;

	switch (rippleStatus) {
		case 1:
			ripple_button.visible	= true;
			vis.visible		= false;
			visbuttons.visible	= false;
		break;


		case 2:
			ripple_button.visible	= false;
			vis.visible		= true;
			visbuttons.visible	= true;
		break;


		case 3:
			ripple_button.visible	= false;
			vis.visible		= false;
			visbuttons.visible	= false;
			rippleStatus		= 0;
		break;
	}
}

function init() {
	theme.closeView('module_video');

	loadPrefs();

	volume_slider.value = player.settings.volume;

	updateMetadata();

	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ? startVideo() : endVideo();

	if (!player.controls.isAvailable("Stop")) {
		endVideo();
	}

	playlist_frame.setColumnResizeMode( 1, "AutoSizeData" );
	playlist_frame.setColumnResizeMode( 0, "Stretches" );
}

function shutdown() {
	savePrefs();
}

function onPlayStateChange() {
	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);

	if (!player.controls.isAvailable("Stop")) {
		endVideo();
	}

	vidIsPlaying ? startVideo() : endVideo();

	updateMetadata();
	detVis();
}

function checkVid() {
	return (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
}

function detVis(override) {
	if (visOn && (player.controls.isAvailable("Stop") || override)) {
		viseffects.visible=true;
	} else {
		viseffects.visible=false;
	}
}

function toggleControls() {
	if(theviddrawerisOpen){
		vidcontrols.moveTo(view.width-316,view.height-96,200);
		theviddrawerisOpen = false;
	} else {
		vidcontrols.moveTo(view.width-316,view.height-62,200);
		theviddrawerisOpen = true;
	}

	drawerbutton.down = theviddrawerisOpen;
}



// shamelessly 'borrowed' from the winamp converter .js and xml
function OnLoadVideo()
{
    SnapToVideo();
	loadVideoPrefs();
}
// makes sure that the video stretches along with your resizing == this could be
// done within the <video/> tags...
function AllowResizeVideo()
{
    mediacenter.videoStretchToFit=true;
    mediacenter.videoShrinkToFit=true; 
    return;
}
// zooms your video window onClick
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
// resizes the window to the video width & height
function SnapToVideo()
{
    if( (!g_fUserHasSized && mediacenter.videoStretchToFit) || !mediacenter.videoStretchToFit)
    {
        var zoom = mediacenter.videoStretchToFit ? 100 : mediacenter.videoZoom;
        var x = (player.currentMedia.imageSourceWidth * (zoom / 100.0));
        var y = (player.currentMedia.imageSourceHeight * (zoom / 100.0));

        g_fExpectingSizeChange = true;
        view.width = x + 16;
        view.height = y + 113;
        g_fExpectingSizeChange = false;
    }
    else
    {
        view.height= player.currentMedia.imageSourceHeight + 113;
        view.width= player.currentMedia.imageSourceWidth + 16;
    }

    vidinfo.value = "Zoom: " + mediacenter.videoZoom + "%";
}
// stops and closes your video 
function OnCloseVideo()
{
    module_video.close();
	saveVideoPrefs();
}
// end caption



function startVideo() {
	vidIsPlaying = true;
	visOn = false;
	detVis();
	ringanim.visible = false;
	theme.openview('module_video');
}

function endVideo() {
	vidIsPlaying = false;
}


function launchInfo() {
		if (infoStatus) {
			infoStatus = false;
			if (theme.closeview('module_info')) {
				launchInfo();
			}
		} else {
			infoStatus = true;
			theme.openview('module_info');
		}
}

function launchPlaylist() {
		if (plStatus) {
			theme.closeview('module_pl');
			plStatus = false;
		} else {
			theme.openview('module_pl');
			plStatus = true;
		}
}

function showEq() {
	if (!eqStatus) {
		eq.moveTo(316,260,200);
	} else {
		eq.moveTo(30,80,200);
	}
}

function chkEq() {
	eqStatus = !eqStatus;
	eq_sub.visible = eqStatus;
}

function infoModuleInit() {
	showPage(1);
}

function updateMetadata() {
	metadata.value = player.currentmedia.getiteminfo("#author");

	if (metadata.value == "") {
		metadata.value = player.currentmedia.getiteminfo("author");
	}

	if (metadata.value != "") {
		metadata.value += " - ";
	}

	metadata.value += player.currentmedia.name;
	metadata.scrolling = (metadata.textWidth>metadata.width);
	metadata.value += (metadata.scrolling) ? "          " : "";
/*
	bitrate.value = player.currentmedia.getiteminfo("#bitrate").substring(0,player.currentmedia.getiteminfo("#bitrate").length-3);

	if (bitrate.value == "") {
		bitrate.value = player.currentmedia.getiteminfo("bitrate").substring(0,player.currentmedia.getiteminfo("bitrate").length-3);
	}

	bitrate.value += (bitrate.value) ? "kbps" : "0kbps";
*/
}

function repeatClick() {
	if (player.Settings.getMode('loop')) {
		player.Settings.setMode('loop','false');
	} else {
		player.Settings.setMode('loop','true');
	}
}

function shuffleClick() {
	if (player.Settings.getMode('shuffle')) {
		player.Settings.setMode('shuffle','false');
	} else {
		player.Settings.setMode('shuffle','true');
	}
}

function loadPrefs() {
	var _eqStatus	= theme.loadPreference('eqStatus');
	var _plStatus	= theme.loadPreference('plStatus');
	var _infoStatus	= theme.loadPreference('infoStatus');

	if (_eqStatus != '--') {
		eqStatus = (_eqStatus.toLowerCase() == 'true') ? false : true;
	} else {
		eqStatus = true;
	}

	if (_plStatus != '--') {
		plStatus = (_plStatus.toLowerCase() == 'true') ? false : true;
	} else {
		plStatus = true;
	}

	if (_infoStatus != '--') {
		infoStatus = (_infoStatus.toLowerCase() == 'true') ? false : true;
	} else {
		infoStatus = true;
	}

	showEq();
	launchPlaylist();
	launchInfo();

	viseffects.currentEffectType = mediacenter.effectType;
	viseffects.currentPreset = mediacenter.effectPreset;
}

function savePrefs() {
	theme.savePreference('eqStatus',eqStatus);
	theme.savePreference('plStatus',plStatus);
	theme.savePreference('infoStatus',infoStatus);

	mediacenter.effectType = viseffects.currentEffectType;
	mediacenter.effectPreset = viseffects.currentPreset;
}

function loadVideoPrefs() {
	var _videoStatus = theme.loadPreference('videoStatus');

	if (_videoStatus != '--') {
		theviddrawerisOpen = (_videoStatus.toLowerCase() == 'true') ? false : true;
	} else {
		theviddrawerisOpen = true;
	}

	toggleControls();
}

function saveVideoPrefs() {
	theme.savePreference('videoStatus',theviddrawerisOpen);
}

// CONTENT SCRIPT

var OVERVIEWOFFSET = 1;
var PRODUCTOFFSET = OVERVIEWOFFSET + 1;
var REVIEWSOFFSET = PRODUCTOFFSET + 1;
var CONTACTOFFSET = REVIEWSOFFSET + 4;
var CONTENTLENGTH = CONTACTOFFSET + 1;

// order: overview, products, reviews, contact
var 	OVERVIEWPG = 2,
	PRODUCTSPG = OVERVIEWPG + 1,
	REVIEWSPG = PRODUCTSPG + 1,
	CONTACTPG = REVIEWSPG + 4;

var currentPage = 1;

var pageArray = new Array
	(
		""

		,


		"TDK Electronics Corporation was established in 1965 to market magnetic recording media in North, Central, and South America.  Headquartered in New York, the company is today a world leader in digital media and consumer hardware solutions."

		,

		"TDK Electronics Corporation develops and markets high-performance electronics and media, including a full line of veloCD Rewritable drives, Tremor multimedia speakers, MOJO CD-MP3 Digital Jukeboxes, 100% Certified CD-R/RW media and recordable DVD media."

		,

		"\n\n\n\n\n\n\n\n\"Got the shakes? You will after hooking up TDK's Tremor multimedia speakers.\""

		,


		"\n\n\n\n\n\n\n\"Tremor sounds like a $1,000 investment in hi-fi sound for a fraction of the cost.\"\n"

		,


		"\n\n\n\n\n\n\"  one of the best in the field based on performance, price, service and support, and other factors affecting overall value.\"\n"

		,

		""

		,

		"\nwww.tdk.com" +
		"\n\n\nwww.tdkestore.com"

		,

		"\n1.800.835.8273\n\n\n1.800.835.8326" +

		"\n\nTDK Electronics Corporation" +
		"\n901 Franklin Avenue" +
		"\nGarden City, NY 11530"

		,


		"\n\nIlmari Heikkinen\n\n\n\nJeff Schader"
	);


var titleArray = new Array
	(
		"Menu"
		,
		"Overview"
		,
		"Products"
		,
		"Reviews"
		,
		"Reviews"
		,
		"Reviews"
		,
		"Reviews"
		,
		"Links"
		,
		"Contact Info"
		,
		"Credits"
	);


var bigTextArray = new Array(pageArray.length);
bigTextArray[0] = "General:\n\n\n\nReviews:\n\n\n\nContact:";
bigTextArray[REVIEWSOFFSET] = "\n\n\n\n\n\n\nTremor Multimedia Speakers:\n\n\n\n--Sound & Vision\n";
bigTextArray[REVIEWSOFFSET+1] = "\n\n\n\n\n\n\n\n\n\n--The Oregonian";
bigTextArray[REVIEWSOFFSET+2] = "\n\n\n\n\nveloCD:\n\n\n\n\n\n--PC World";
bigTextArray[CONTACTOFFSET] = "Main TDK Web Site:\n\n\nTDK eStore:";
bigTextArray[CONTACTOFFSET+1] = "Customer Service:\n\n\nTechnical Support:";
bigTextArray[CONTACTOFFSET+2] = "Skin Graphics And Programming:\n\n\nCreative Input And\nCracking The Whip:\n\n\nAnd a great big thank you to Roman, Löwenadler and Kinwashi, you guys rock.";

var linkTextArray = new Array(pageArray.length);
linkTextArray[0] = "\nCompany Overview\nProducts\n\n\nTremor Multimedia Speakers\nveloCD\n\n\nLinks\nContact Information\nCredits";
linkTextArray[CONTACTOFFSET] = "\nwww.tdk.com\n\n\nwww.tdkestore.com";

var hexTable = new Array(0,1,2,3,4,5,6,7,8,9,'A','B','C','D','E','F');


var currentLinks = new Array(16);


var linkURLArray = new Array(pageArray.length);
linkURLArray[0] = new Array(16);
linkURLArray[0][1] = "subpage:2";
linkURLArray[0][2] = "subpage:3";
linkURLArray[0][5] = "subpage:4";
linkURLArray[0][6] = "subpage:6";
linkURLArray[0][9] = "subpage:8";
linkURLArray[0][10] = "subpage:9";
linkURLArray[0][11] = "subpage:10";

linkURLArray[CONTACTOFFSET] = new Array(16);
linkURLArray[CONTACTOFFSET][1] = "http://www.tdk.com";
linkURLArray[CONTACTOFFSET][4] = "http://www.tdkestore.com";

linkURLArray[CONTACTOFFSET+2] = new Array(16);
linkURLArray[CONTACTOFFSET+2][11] = "http://www.theskinsfactory.com";
linkURLArray[CONTACTOFFSET+2][12] = "http://www.theskinsfactory.com";


var imageArray = new Array(pageArray.length);
imageArray[REVIEWSOFFSET] = new Array();
imageArray[REVIEWSOFFSET]["name"] = "info_pics_tremor.gif";
imageArray[REVIEWSOFFSET]["width"] = 125;
imageArray[REVIEWSOFFSET]["height"] = 86;

imageArray[REVIEWSOFFSET+1] = imageArray[REVIEWSOFFSET];

imageArray[REVIEWSOFFSET+2] = new Array();
imageArray[REVIEWSOFFSET+2]["name"] = "info_pics_fwvelocd.gif";
imageArray[REVIEWSOFFSET+2]["width"] = 125;
imageArray[REVIEWSOFFSET+2]["height"] = 58;

imageArray[REVIEWSOFFSET+3] = new Array();
imageArray[REVIEWSOFFSET+3]["name"] = "info_pics_velocdbox.gif";
imageArray[REVIEWSOFFSET+3]["width"] = 125;
imageArray[REVIEWSOFFSET+3]["height"] = 155;

imageArray[CONTACTOFFSET+2] = new Array();
imageArray[CONTACTOFFSET+2]["name"] = "info_pics_kigsig.gif";
imageArray[CONTACTOFFSET+2]["width"] = 125;
imageArray[CONTACTOFFSET+2]["height"] = 155;

function makeLinks(pagenum) {
	if (linkURLArray[pagenum]) {
		currentLinks = linkURLArray[pagenum];

		for (var i=0; i<16; i++) {
			eval("var linkHandle = link_" + hexTable[i]);

			if (linkURLArray[pagenum][i]) {
				linkHandle.enabled	= true;
				linkHandle.cursor	= "hand";
			} else {
				linkHandle.enabled	= false;
				linkHandle.cursor	= "system";
			}
		}
	} else {
		clearLinks();
	}
}

function clearLinks() {
	currentLinks = new Array(16);

	for (var i=0; i<16; i++) {
		eval("var linkHandle = link_" + hexTable[i]);
		linkHandle.enabled	= false;
		linkHandle.cursor	= "system";
	}
}

function launchLink(linknum) {
	if (currentLinks[linknum].substring(0,8)=="subpage:") {
		showPage(currentLinks[linknum].substring(8,currentLinks[linknum].length));
	} else {
		player.launchURL(currentLinks[linknum]);
	}
}

function showPage(pagenum) {
	currentPage = pagenum;

	content_text.value 	= pageArray[(currentPage-1)];
	content_title_white.value = titleArray[(currentPage-1)];
	content_big.value	= bigTextArray[(currentPage-1)];
	content_links.value	= linkTextArray[(currentPage-1)];
	makeLinks((currentPage-1));
	makeImage((currentPage-1));
}

function nextPage() {
	if (currentPage < pageArray.length) {
		currentPage++;
		showPage(currentPage);
	} else {
		currentPage = 1;
		showPage(currentPage);
	}
}

function prevPage() {
	if (currentPage > 1) {
		currentPage--;
		showPage(currentPage);
	} else {
		currentPage = pageArray.length;
		showPage(currentPage);
	}
}


function makeImage(pagenum) {
	if (imageArray[pagenum]) {
		content_image.width	= imageArray[pagenum]["width"];
		content_image.height	= imageArray[pagenum]["height"];

		content_image.left	= 8;
		content_image.top	= 23;

		content_image.backgroundImage = imageArray[pagenum]["name"];
		content_image.visible = true;
	} else {
		content_image.visible = false;
	}
}

// END TDK Script