function updateMetaData() {

	var metaString = "";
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
	txtMetaData.value = metaString;
	txtMiniMetaData.value = metaString;

	if (player.playstate == 3) { // Playing
		btnPause.alphablendto(0,400);
		btnStop.alphablendto(0,400);
		btnPauseMini.alphablendto(0,400);
		btnStopMini.alphablendto(0,400);
		//btnLights.visible = true;
	}
	if (player.playstate == 2) { // Paused
		btnPlay.alphablendto(0,400);
		btnPlayMini.alphablendto(0,400);
		//btnLights.visible = false;
	}
	if (player.playstate == 1) { //stopped
		btnPause.alphablendto(0,400);
		btnPlay.alphablendto(0,400);
		btnPauseMini.alphablendto(0,400);
		btnPlayMini.alphablendto(0,400);
		//btnLights.visible = false;
	}
}

function switchView() {
	mainBack.visible = false;
	miniBack.visible = true;
	
}

function switchViewBack() {
	mainBack.visible = true;
	miniBack.visible = false;
	
}