var keyopen = true;
var visopen = false;
var mainopen = false;
var playlistopen = false;
var eqopen= false;

var vidIsPlaying = false;

function Init()
{
	drawer.moveTo(325,325,6000);
	PlaylistFrame.setColumnResizeMode(0, "Stretches");
    	PlaylistFrame.setColumnResizeMode(1, "AutoSizeData");

	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ? startVideo() : endVideo();
	
	
}

function onOpenState() {
		
		
	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ? startVideo() : endVideo();
	
	visual.visible = true;
	keysub.visible = true;
	key.visible = true;
	keyopen = true;
	detplay();
	
	playlistsub.visible = false;
	backb.visible = false;
	eqsub.visible = false;
	updateMetadata();
	
	
	
	emoneelink.enabled = false;
	Time.enabled = false;
	volume.enabled = false;
	seek.enabled = false;
	metadata.enabled = false;
	stopped.enabled = false;
	ready.enabled = false;
	display.enabled = false;
}

function onPlayStateChange() {
	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ? startVideo() : endVideo();
	
	visual.visible = true;
	

	playlistsub.visible = false;
	backb.visible = false;
	eqsub.visible = false;
	updateMetadata();
	detplay();

	emoneelink.enabled = false;
	Time.enabled = false;
	volume.enabled = false;
	seek.enabled = false;
	metadata.enabled = false;
	stopped.enabled = false;
	ready.enabled = false;
	display.enabled = false;
}

function startVideo() {
	playlistsub.visible = false;
	PlaylistFrame.visible = false;
	video.visible = true;
	vid.visible = true;
	visual.visible = false;
	visEffects.visible = false;
	keysub.visible = false;
	key.visible = false;
	cont1.visible = false;
	cont2.visible = false;
	controlsen.visible = false;
	

	
	emoneelink.enabled = false;
	Time.enabled = false;
	volume.enabled = false;
	seek.enabled = false;
	metadata.enabled = false;
	stopped.enabled = false;
	ready.enabled = false;
	display.enabled = false;
	visbutton.upToolTip = "Show Video";
	
		
}
function endVideo() {
	
		video.visible = false;
		vid.visible = false;
		cont1.visible = true;
		cont2.visible = true;
				
	
		controlsen.visible = true;

		cont1.enabled = true;
		cont2.enabled = true;
		emoneelink.enabled = true;
		Time.enabled = true;
		volume.enabled = true;
		seek.enabled = true;
		metadata.enabled = true;
		stopped.enabled = true;
		ready.enabled = true;
		display.enabled = true;
		eqopen = false;
		playlistopen = false;
		detplay();
		

	
}

function sudda() {
	shutter.visible = false;
	drawerb.moveTo(305,305,3000);
	
}
function sudda2() {
	eanim.visible = false;
	
}

function playlist() {
		
	if (playlistopen) {

		wipem();
		playlistopen = false;

		

	} else {
		PlaylistFrame.visible = true;
		playlistsub.visible = true;
		eqsub.visible = false;
		visual.visible = false;
		backb.visible = true;
		shutter2.visible = false;
		key.visible = false;
		keysub.visible = false;
	
		emoneelink.enabled = false;
		Time.enabled = false;
		volume.enabled = false;
		seek.enabled = false;
		metadata.enabled = false;
		stopped.enabled = false;
		ready.enabled = false;
		display.enabled = false;
		playlistopen = true;
		eanim.visible = false;
		
	}
	
}


function showvis() {


	if (vidIsPlaying) {
		controlsen.visible = false;
		video.visible = true;
		vid.visible = true;
		playlistsub.visible = false;
		eqsub.visible = false;
		visual.visible = false;
		backb.visible = false;
		visEffects.visible = false;
		cont1.visible = false;
		cont2.visible = false;
		
		
	} else {
		if (keyopen) {
			playlistsub.visible = false;
			eqsub.visible = false;
			visual.visible = true;
			backb.visible = false;
			video.visible = false;
			vid.visible = false;
			visEffects.visible = true;
			keyfreeze.visible = false;
			key.visible = false;
			keysub.visible = false;
			keyopen = false;
			visopen = true;
			mainopen = false;
			visbutton.upToolTip = "Show Main Display";

			emoneelink.enabled = false;
			Time.enabled = false;
			volume.enabled = false;
			seek.enabled = false;
			metadata.enabled = false;
			stopped.enabled = false;
			ready.enabled = false;
			display.enabled = false;
			
		} else if (visopen) {
			playlistsub.visible = false;
			eqsub.visible = false;
			visual.visible = false;
			backb.visible = false;
			video.visible = false;
			vid.visible = false;
			visEffects.visible = false;
			key.visible = false;
			keysub.visible = false;
			mainopen = true;
			visopen = false;
			keyopen = false;
			visbutton.upToolTip = "Show Key Animation";

			emoneelink.enabled = true;
			Time.enabled = true;
			volume.enabled = true;
			seek.enabled = true;
			metadata.enabled = true;
			stopped.enabled = true;
			ready.enabled = true;
			display.enabled = true;
	

			
		} else if (mainopen) {
			playlistsub.visible = false;
			eqsub.visible = false;
			visual.visible = true;
			backb.visible = false;
			video.visible = false;
			vid.visible = false;
			visEffects.visible = false;
			key.visible = true;
			keysub.visible = true;
			keyopen = true;
			visopen = false;
			mainopen = false;
			visbutton.upToolTip = "Show Visualization";

			emoneelink.enabled = false;
			Time.enabled = false;
			volume.enabled = false;
			seek.enabled = false;
			metadata.enabled = false;
			stopped.enabled = false;
			ready.enabled = false;
			display.enabled = false;
	
		}
	}
}



function showeq() {
	if (eqopen) {

		wipem();
		eqopen = false;

		

	} else {

		eqsub.visible = true;
		playlistsub.visible = false;
		visual.visible = false;
		backb.visible = true;
		shutter2.visible = false;
		key.visible = false;
		keysub.visible = false;
		


	
		emoneelink.enabled = false;
		Time.enabled = false;
		volume.enabled = false;
		seek.enabled = false;
		metadata.enabled = false;
		stopped.enabled = false;
		ready.enabled = false;
		display.enabled = false;
		eqopen = true;
		eanim.visible = false;
	}
}

function showinfo() {
	
	info.visible = true;
	info1.visible = true;
	
	cont1.visible = false;
	cont2.visible = false;
	
	controlsen.visible = false;
	
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	links.visible = false;
	contact2.visible = false;
	contact.visible = false;
	credits.visible = false;

	PlaylistFrame.visible = false;
	vid.visible = false;
	video.visible = false;
	visual.visible = false;
	playlistsub.visible = false;
	
	Time.enabled = false;
	volume.enabled = false;
	seek.enabled = false;
	metadata.enabled = false;
	
	emoneelink.enabled = false;
	
	stopped.enabled = false;
	ready.enabled = false;
	display.enabled = false;

	
	
	
}

function detplay() {
	if (vidIsPlaying) {
		visbutton.upToolTip = "Show Video";

	} else  if (visopen) {
	
		visbutton.upToolTip = "Show Main Display";
	} else  if (mainopen) {
		
		visbutton.uptooltip = "Show Key Animation";	

	
	} else  {
		visbutton.uptooltip = "Show Visualization";
	}
}

function wipem() {
	
	cont1.visible = true;
	cont2.visible = true;
	controlsen.visible = true;
	

	cont1.enabled = true;
	cont2.enabled = true;
	emoneelink.enabled = true;
	Time.enabled = true;
	volume.enabled = true;
	seek.enabled = true;
	metadata.enabled = true;
	stopped.enabled = true;
	ready.enabled = true;
	display.enabled = true;
	eqopen = false;
	playlistopen = false;

	playlistsub.visible = false;
	eqsub.visible = false;
	visual.visible = false;
	backb.visible = false;
	key.visible = false;
	keysub.visible = false;
	info.visible = false;
	info1.visible = false;
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	contact.visible = false;
	links.visible = false;
	contact2.visible = false;
	credits.visible = false;
	detplay();
	

	
}


function getMetaData(mediaobject)
 {
     var temptext="metadata\r----------";
     var attributename;
     for (var i=0; i<mediaobject.attributeCount;i++)
     {
     attributename=mediaobject.getAttributeName(i);
     temptext+="\r" + attributename + ": " +
     mediaobject.getItemInfo(attributename);
     }
     return temptext;
 }
function UpdateMetadata()
{
    artist.value =
        player.currentmedia.getiteminfo("author");
}



function showinfo1() {
	info1.visible = true;
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	links.visible = false;
	contact.visible = false;
	contact2.visible = false;
	credits.visible = false;
}
function showinfo2() {
	info1.visible = false;
	info2.visible = true;
	info3.visible = false;
	info4.visible = false;
	links.visible = false;
	contact.visible = false;
	contact2.visible = false;
	credits.visible = false;
}
function showinfo3() {
	info1.visible = false;
	info2.visible = false;
	info3.visible = true;
	info4.visible = false;
	links.visible = false;
	contact.visible = false;
	contact2.visible = false;
	credits.visible = false;
}
function showinfo4() {
	info1.visible = false;
	info2.visible = false;
	info3.visible = false;
	info4.visible = true;
	links.visible = false;
	contact.visible = false;
	contact2.visible = false;
	credits.visible = false;
}
function showlinks() {
	info1.visible = false;
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	links.visible = true;
	contact.visible = false;
	contact2.visible = false;
	credits.visible = false;
}
function showcontact() {
	info1.visible = false;
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	links.visible = false;
	contact.visible = true;
	contact2.visible = false;
	credits.visible = false;
	
}
function showcontact2() {
	info1.visible = false;
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	links.visible = false;
	contact2.visible = true;
	contact.visible = false;
	credits.visible = false;
	
}
function showcredits() {
	info1.visible = false;
	info2.visible = false;
	info3.visible = false;
	info4.visible = false;
	links.visible = false;
	contact2.visible = false;
	contact.visible = false;
	credits.visible = true;
	video.visible = false;
	vid.visible = false;
	visual.visible = false;
	PlaylistFrame.visible = false;

}