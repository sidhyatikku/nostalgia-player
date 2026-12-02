/*                 DaRkFuSsIoOn
          http://kkonne.wincustomize.com
          nos4a2tattooartkain@hotmail.com
                   BIOMECHANICAL
*/



//=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-
//
// EQSelectMenu
//
function EQSelectMenu()
{
    var index = 0;
    var max = Equalizer.presetCount;

    mnuEQSelect.deleteAll();

    for (index=0; index<max; index++)
    {
        mnuEQSelect.AppendItem( eq.presetTitle(index) );
    }
    
    mnuEQSelect.selectedItem = eq.currentPreset;
    mnuEQSelect.show();
}


function playsound(type) {
theme.playsound( type );
}

function introTimer(){
        Main0.alphaBlendTo(0,3500);
        Controles0.backgroundImage = "open.gif";
        Controles1.backgroundImage = "controles1_open.gif";
        playsound('A-1.wav');
        view.timerInterval = 0;
}

var ControlesEstado = false;

function toggleControless(){
        if(!ControlesEstado){
               Controles0.backgroundImage = "close.gif";
               Controles1.backgroundImage = "controles1_close.gif";
               Controles0Button.down = false;
               ControlesEstaticos.visible = true;
               ControlesEstaticos1.visible = true;
               ControlesEstado = !ControlesEstado;
               playsound('A-3.wav');
           }else{
               Controles0.backgroundImage = "open.gif";
               Controles1.backgroundImage = "controles1_open.gif";
               Controles0Button.down = true;
               ControlesEstaticos.visible = false;
                ControlesEstaticos1.visible = false;
               ControlesEstado = !ControlesEstado;
               playsound('A-1.wav');     
        }
}

function vwPlayer_OnLoad(){
    onPlayStateChange();
    MainLoad();
}

function onPlayStateChange() {
	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ?	OpenVideo() : none() ; 
}

var VideoIsOpen = false;

function OnLoadvid() {
    VideoIsOpen = true;
   
if (player.currentMedia.imageSourceWidth<280){
        view.Width= 280 + 18;
        view.Height= player.currentMedia.imageSourceHeight * 280 / player.currentMedia.imageSourceWidth + 64;
}else{
        view.width= player.currentMedia.imageSourceWidth + 18;
        view.height= player.currentMedia.imageSourceHeight + 64;
}
        view.minWidth= 280 + 18;
        view.minHeight= player.currentMedia.imageSourceHeight * 280 / player.currentMedia.imageSourceWidth + 64;

        view.maxWidth= 1280 + 18;
        view.maxHeight= player.currentMedia.imageSourceHeight * 1280 / player.currentMedia.imageSourceWidth + 64;
}

function OpenVideo() {
	if (player.controls.isAvailable("Stop")) {
		theme.openview('Video');
	    VideoIsOpen = true;
	}
}

function CloseVideo() {

        if(player.currentMedia.ImageSourceWidth>0) {
	player.controls.stop();
        Video.close();
        }
}  

function MainLoad(){
	var _seekStatus = theme.loadPreference('seekStatus');

	if (_seekStatus != '--')
	{
		seekStatus = (_seekStatus.toLowerCase() == 'true') ? false : true;
	} else {
		seekStatus = true;
	}

	mostrarEstado();
}

function onCloseMain() {
		theme.savePreference('seekStatus',seekStatus);
}

var seekStatus = true;

function DigitosSeek( seconds )
{
	

	if( !seekStatus )
    {
        seconds = player.currentMedia.duration - seconds;
    }
       
	frame = 11
    seconds = seconds - seconds % 1;

    tiempo4.left = -( seconds % 10 ) * frame;

    seconds = seconds - ( seconds % 10);
    tiempo3.left = -( ( seconds % 60 ) / 10 ) * frame;

    seconds = seconds - ( seconds % 60 );
    seconds = seconds / 60;
    tiempo2.left = -( seconds % 10 ) * frame;

    seconds = seconds - ( seconds % 10 );
    tiempo1.left = -( seconds / 10 ) * frame;
}

function mostrarEstado()
{

    seekStatus = !seekStatus;

    if( seekStatus )
    {
        diagonal.visible = false;
		tiempo1.upToolTip = tiempo2.upToolTip = tiempo3.upToolTip = tiempo4.upToolTip = timeElapsed.toolTip;
    }
    else
    {
        diagonal.visible = true;
		tiempo1.upToolTip = tiempo2.upToolTip = tiempo3.upToolTip = tiempo4.upToolTip = timeRemaining.toolTip;
    }

	seconds = seek.value;

	DigitosSeek( seconds );
}

function VissTo1(){
        Visualizaciones.visible = false;
        VisualizacionesA.visible = true;
        Viss.visible = true;
        Viss.alphaBlend = 0;
        Viss.alphaBlendTo(255,600);
}

function VissTo2(){
        VisualizacionesA.visible = false;
        Visualizaciones.visible = true;
        Viss.alphaBlend = 255,
        Viss.alphaBlendTo(0,600);
}
 
function EndViss(){
        if (Viss.alphaBlend == 0){
        Viss.visible = false;
        }
}   

function hideText(){
        Visualization0Text.alphaBlendTo(0,700);
}       

function cambioViss(){
        Visualization0Text.alphaBlendTo(255,700);
        Visualization0Text.value = Visualization0.currentEffectTitle + ": " + Visualization0.currentPresetTitle;
}

function ShowText(){
        Visualization0Text.alphaBlendTo(255,700);
}

function toggleEqualizer(){
        if (theme.loadPreference("EqualizerView") == "true")
	{
		theme.savePreference("EqualizerView", "false");
		theme.closeView("EqualizerView");
	}
	else
		theme.openView("EqualizerView");
}

function onLoad_EqualizerView()
{

        if(Equalizer.enhancedAudio)
	{
		setEq()
	}
	else
	{
		setEqOff('0')
	}

	var EqTemp;

	theme.savePreference("EqualizerView", "true");

	EqTemp = theme.loadPreference("EqualizerWidth");

	if (EqTemp != "--")
		EqualizerView.width = EqTemp;

	EqTemp = theme.loadPreference("EqualizerHeight");

	if (EqTemp != "--")
		EqualizerView.height = EqTemp;
        }


function onClose_EqualizerView()
{
	theme.savePreference("EqualizerWidth", EqualizerView.width);
	theme.savePreference("EqualizerHeight", EqualizerView.height);
}

function efectoEq()
{
	Equalizer.enhancedAudio = !Equalizer.enhancedAudio

	if(Equalizer.enhancedAudio)
	{
		setEq()
	}
	else
	{
		setEqOff('1000')
	}
}

function setEq()
{
	Equalizer.enhancedAudio = true;
        Slider10.alphaBlendTo(255,1000);
        Slider11.alphaBlendTo(255,1000);
        WowButton.down = true;
        Slider10.cursor = "hand";
        Slider11.cursor = "hand";
}

function setEqOff(speed)
{
	Equalizer.enhancedAudio = false;
	Slider10.alphaBlendTo(100,speed);
        Slider11.alphaBlendTo(100,speed);
	WowButton.down = false;
	Slider10.cursor = "system";
	Slider11.cursor = "system";
}   

function VidsetAlpha(){
        OpVideo.visible = true;
        OpVideo.alphaBlend = 1;
        OpVideo.alphaBlendTo(255,500);
}

function VidsetAlpha1(){
        OpVideo.alphaBlendTo(0,500);
}

function EndVidSetAlpha(){
        if (OpVideo.alphaBlend == 0){
        OpVideo.visible = false;
        }
}   

function togglePlaylist(){
        
        if (theme.loadPreference("Playlistview") == "true")
	{
		theme.savePreference("Playlistview", "false");
		theme.closeView("Playlistview");
	}
	else
		theme.openView("Playlistview");
}

function onLoad_Playlistview()
{
	var PlTemp;

	theme.savePreference("Playlistview", "true");

	PlTemp = theme.loadPreference("PlaylistWidth");

	if (PlTemp != "--")
		Playlistview.width = PlTemp;

	PlTemp = theme.loadPreference("playlistHeight");

	if (PlTemp != "--")
		Playlistview.height = PlTemp;
}




function onClose_PlaylistView()
{
	theme.savePreference("playlistWidth", Playlistview.width);
	theme.savePreference("playlistHeight", Playlistview.height);
}   