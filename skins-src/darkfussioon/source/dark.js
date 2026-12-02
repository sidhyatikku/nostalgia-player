/*
	         DaRkFuSsIoOn
	   darkfussioon@hotmail.com
	         DaRkFuSsIoOn
*/

//=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-
//
// EQSelectMenu
//
function EQSelectMenu(){
    var index = 0;
    var max = Equalizer.presetCount;

    mnuEQSelect.deleteAll();

    for (index=0; index<max; index++){
        mnuEQSelect.AppendItem( eq.presetTitle(index) );
    }
    
    mnuEQSelect.selectedItem = eq.currentPreset;
    mnuEQSelect.show();
}

function playsound(type){
theme.playSound( type );
}

var ConteoCuadros = 0;
var EstadoInicial = 0;
var ControlesEstado = false;

function TimerMainControles()
{
	if(!EstadoInicial){
		if(ConteoCuadros==0&&"false"==theme.loadPreference("playsound")){
			ConteoCuadros = 263;
		}else if(ConteoCuadros==263||player.playState==3||player.openState==12){
			mainBack.backgroundImage ="main_back.png";
			view.timerInterval = 0;
			EstadoInicial = !EstadoInicial;
			BotonesPrincipales1.visible = true;
                        BotonesPrincipales2.visible = false;
                        TiempoSig.visible = true;
                        diagonal.visible = true;
                        tiempo1.visible = true;
                        tiempo2.visible = true;
                        tiempo3.visible = true;
                        tiempo4.visible = true;
                        LuzArriba.visible = true;
			ConteoCuadros = 263;
			return;
		}
		
		ConteoCuadros++
		mainBack.backgroundImage = "Dark/fussioon_" + ConteoCuadros + ".png";
		view.timerInterval = 50;
            if(ConteoCuadros==101){
                    playsound('luz_3.wav');
            } 
            if(ConteoCuadros==118){
                    playsound('06.wav');
            }
            if(ConteoCuadros==135){
                    playsound('06.wav');
            }
            if(ConteoCuadros==150){
                    playsound('06.wav');
            }
            if(ConteoCuadros==161){
                    playsound('05.wav');
            }
            if(ConteoCuadros==189){
                    playsound('luz_3.wav');
            }
            if(ConteoCuadros==206){
                    playsound('Puerta_1.wav');
            }
            if(ConteoCuadros==1){
                    playsound('Intro.wav');
            }
            if(ConteoCuadros==62){
                    playsound('Inner.wav');
            }
	
	}else{
		BotonesPrincipales1.visible = false;
	        TiempoSig.visible = false;
                diagonal.visible = false;
                tiempo1.visible = false;
                tiempo2.visible = false;
                tiempo3.visible = false;
                tiempo4.visible = false;
                LuzArriba.visible = false;
                Viss.visible = false;

		if(!ControlesEstado){
			ConteoCuadros--
			mainBack.backgroundImage = "Dark/fussioon_" + ConteoCuadros + ".png";
			view.timerInterval = 50;
			if(ConteoCuadros==183){
				view.timerInterval = 0;
				ControlesEstado = !ControlesEstado;
                                BotonesPrincipales1.visible = false;
                                BotonesPrincipales2.visible = true;
                                
			}
                 if(ConteoCuadros==195){
                    playsound('luz_3.wav');
                 }
                 if(ConteoCuadros==262){
                    playsound('Puerta_1.wav');
                 }
		}else{
			ConteoCuadros++
			mainBack.backgroundImage = "Dark/fussioon_" + ConteoCuadros + ".png";
			view.timerInterval = 50;
			if(ConteoCuadros==263){
	        	mainBack.backgroundImage ="main_back.png";
				view.timerInterval = 0;
				ControlesEstado = !ControlesEstado;
				BotonesPrincipales1.visible = true;
                                BotonesPrincipales2.visible = false;
                                TiempoSig.visible = true;
                                diagonal.visible = true;
                                tiempo1.visible = true;
                                tiempo2.visible = true;
                                tiempo3.visible = true;
                                tiempo4.visible = true;
                                LuzArriba.visible = true;
			}
                      if(ConteoCuadros==189){
                         playsound('luz_3.wav');
                      }
                      if(ConteoCuadros==206){
                         playsound('Puerta_1.wav');
                     }
		}
	}
}

function vwPlayer_OnLoad(){
        onPlayStateChange();
        MainLoad();
        vissEffects.currentEffectType = mediacenter.effectType;
	vissEffects.currentPreset = mediacenter.effectPreset;
}

function onPlayStateChange(){
	vidIsPlaying = (player.OpenState == osMediaOpen) && (player.currentMedia.ImageSourceWidth>0);
	vidIsPlaying ?	OpenVideo() : none() ; 
}

var VideoIsOpen = false;

function OnLoadvid(){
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

function OpenVideo(){
	if(player.controls.isAvailable("Stop")){
		theme.openview('Video');
	        VideoIsOpen = true;
	}
}

function CloseVideo(){
       if(player.currentMedia.ImageSourceWidth>0){
	player.controls.stop();
        Video.close();
        }
} 

function MainLoad(){
	var _seekStatus = theme.loadPreference('seekStatus');
        if(_seekStatus != '--'){
		seekStatus = (_seekStatus.toLowerCase() == 'true') ? false : true;
	}else{
		seekStatus = true;
	}

	mostrarEstado();
}

function onCloseMain(){
	theme.savePreference('seekStatus',seekStatus);
}

function onFast(){
	if(player.openState!=13) return;
	
	if(player.controls.currentPosition < player.currentMedia.duration){
		player.controls.currentPosition+=5;
	}else{
		player.controls.currentPosition = player.currentMedia.duration;
	}
}

function onReverse(){
	if(player.controls.currentPosition > 5){
		player.controls.currentPosition-=5;
	}else{
		player.controls.currentPosition = 0;
	}
}

var seekStatus = true;

function DigitosSeek( seconds ){
	if( !seekStatus ){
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

var TiempoDeEstado = false;

function mostrarEstado(){

    seekStatus = !seekStatus;

    if( seekStatus ){
        diagonal.visible = false;
		tiempo1.UpToolTip = "Remaining Time";
                tiempo2.UpToolTip = "Remaining Time";
                tiempo3.UpToolTip = "Remaining Time";
                tiempo4.UpToolTip = "Remaining Time";
                TiempoDeEstado = !TiempoDeEstado;
    }else{
        diagonal.visible = true;
		tiempo1.UpToolTip = "Current Time";
                tiempo2.UpToolTip = "Current Time";
                tiempo3.UpToolTip = "Current Time";
                tiempo4.UpToolTip = "Current Time";
                TiempoDeEstado = !TiempoDeEstado;
    }

	seconds = seek.value;

	DigitosSeek( seconds );
}

var conteoCuadrosEqualizador = 0;
var equalizadorEstado = 0;

function EqualizerviewTimer(){
	if(!equalizadorEstado){ 
     if(conteoCuadrosEqualizador==86){
                EqualizerDarkBack.backgroundImage = "Equalizador_Frente_1.png";
                view.timerInterval = 50;
	        conteoCuadrosEqualizador = 86;
                EqualizerControls.visible = true;
                EqualizerControls.alphaBlendTo(255,500);
                equalizadorEstado = !equalizadorEstado;
		return;
                }         
		conteoCuadrosEqualizador++
		EqualizerDarkBack.backgroundImage = "EqualizadorBack/Eqfussioon_" + conteoCuadrosEqualizador + ".png";
                view.timerInterval = 50;
                }
            if(conteoCuadrosEqualizador==1){
                        playsound('intro_1_Eq.wav');
            }
            if(conteoCuadrosEqualizador==8){
                        playsound('intro_2_Eq.wav');
            }
            if(conteoCuadrosEqualizador==15){
                        playsound('intro_3_Eq.wav');
            }
            if(conteoCuadrosEqualizador==82){
            playsound('Open_1.wav');
            }
            if(conteoCuadrosEqualizador==46){
            playsound('Open_2.wav');
            }
            if(conteoCuadrosEqualizador==56){
            playsound('Open_3.wav');
            }
}

function toggleDarkfussioonEqualizador(){
        if (theme.loadPreference("Equalizerview") == "true"){
		theme.savePreference("Equalizerview", "false");
		theme.closeView("Equalizerview");
	}else
		theme.openView("Equalizerview");
}

function onLoad_Equalizerview(){
        if(Equalizer.enhancedAudio){
		setEq()
	}else{
		setEqOff('0')
}
	var EqTemp;

	theme.savePreference("Equalizerview", "true");

	EqTemp = theme.loadPreference("EqualizerWidth");

	if (EqTemp != "--")
		Equalizerview.width = EqTemp;

	EqTemp = theme.loadPreference("EqualizerHeight");

	if (EqTemp != "--")
		Equalizerview.height = EqTemp;
}

function onClose_Equalizerview(){
	theme.savePreference("EqualizerWidth", Equalizerview.width);
	theme.savePreference("EqualizerHeight", Equalizerview.height);
} 

function efectoEq(){
	Equalizer.enhancedAudio = !Equalizer.enhancedAudio

	if(Equalizer.enhancedAudio){
		setEq()
	}else{
		setEqOff('1000')
	}
}

function setEq(){
	Equalizer.enhancedAudio = true;
        Slider10.alphaBlendTo(255,1000);
        Slider11.alphaBlendTo(255,1000);
        EnhAudioButton.down = true;
        Slider10.cursor = "hand";
        Slider11.cursor = "hand";
}

function setEqOff(speed){
	Equalizer.enhancedAudio = false;
	Slider10.alphaBlendTo(100,speed);
        Slider11.alphaBlendTo(100,speed);
	EnhAudioButton.down = false;
	Slider10.cursor = "system";
	Slider11.cursor = "system";
}

function EqualizerTimer(){
        Eq3.alphaBlendTo(255,300);
        playsound('Sound_Timer.wav');
        view.timerInterval = 0;
}

var VideOpcionesEstado = false;

function ShowVidopt(){
        if(!VideOpcionesEstado){
              EqualizerVideoOpcionesBack.visible = true;
              EqualizerVideoOpcionesBack.alphaBlendTo(230,500);
              playsound('Click.wav');
              VideOpcionesEstado = true;
        }else{
              EqualizerVideoOpciones.alphaBlendTo(0,500);
              VideOpcionesEstado = false;
              playsound('Click.wav');
              }
}

function EqualizerVideoOpcionesBackAlpha(){
         if(EqualizerVideoOpcionesBack.alphaBlend==230){
               EqualizerVideoOpciones.visible = true;
               EqualizerVideoOpciones.alphaBlendTo(255,500);
          }
         if(EqualizerVideoOpcionesBack.alphaBlend==0){
               EqualizerVideoOpcionesBack.visible = false;
          }
}

function EqualizerVideoOpcionesAlpna(){
         if(EqualizerVideoOpciones.alphaBlend==0){
               EqualizerVideoOpciones.visible = false;
               EqualizerVideoOpcionesBack.alphaBlendTo(0,500);
          }
}

function PlaylistTimer(){
        playsound('Click_1.wav');
        view.timerInterval = 0;
}

function togglePlaylist(){
        if (theme.loadPreference("Playlistview") == "true"){
		theme.savePreference("Playlistview", "false");
		theme.closeView("Playlistview");
	}else
		theme.openView("Playlistview");
}

function onLoad_Playlistview(){
	var PlTemp;

	theme.savePreference("Playlistview", "true");

	PlTemp = theme.loadPreference("PlaylistWidth");

	if (PlTemp != "--")
		Playlistview.width = PlTemp;

	PlTemp = theme.loadPreference("playlistHeight");

	if (PlTemp != "--")
		Playlistview.height = PlTemp;
}

function onClose_PlaylistView(){
	theme.savePreference("playlistWidth", Playlistview.width);
	theme.savePreference("playlistHeight", Playlistview.height);
}  

function hideText(){
        Visualization0Text.alphaBlendTo(0,300);
}       

function ShowText(){
        Visualization0Text.alphaBlendTo(255,300);
}

function cambioViss(){
        Visualization0Text.alphaBlendTo(255,300);
        Visualization0Text.value = Visualization0.currentEffectTitle + ": " + Visualization0.currentPresetTitle;
}

function VissVisualOpen(){
         Viss.visible = true;
         playsound('Click.wav');
}

function VissVisualClose(){
         Viss.visible = false;
         playsound('Click.wav');
}

function DaRkInnTimerMenuDrakma(){
        playsound('Click.wav');
        Drakmaview.alphaBlendTo(255,500);
        view.timerInterval = 0;
}

function DrakmaViewAlpha(){
        if(Drakmaview.alphaBlend==255){
                     BackMenuFotoInfoDrakma.moveTo(138,55,350);
        }
}

function BackMenuFotoInfoMoves(){
        DrakmaFoto1.alphaBlendTo(255,400);
        DrakmaNickBack.moveTo(52,194,650);
        DrakmaNickBack.alphaBlendTo(80,600);
}

function DrakmaNickBackMoves(){
        DrakmaNickBack.moveTo(52,55,1200);
        DrakmaNickBack.alphaBlendTo(255,1200);
}

function DrakmaSiguiente1(){
        DrakmaFoto1.visible = false;
        DrakmaFoto1.alphaBlend = 0;
        DrakmaFoto2.visible = true;
        DrakmaFoto2.alphaBlendTo(255,350);
        DrakmaButtonMenuSiguiente1.visible = false;
        DrakmaButtonMenuSiguiente2.visible = true;
        DrakmaButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function DrakmaAnterior1(){
        DrakmaFoto1.visible = true;
        DrakmaFoto1.alphaBlendTo(255,350);
        DrakmaFoto2.visible = false;
        DrakmaFoto2.alphaBlend = 0;
        DrakmaButtonMenuSiguiente1.visible = true;
        DrakmaButtonMenuSiguiente2.visible = false;
        DrakmaButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function DrakmaSiguiente2(){
        DrakmaFoto2.visible = false;
        DrakmaFoto2.alphaBlend = 0;
        DrakmaFoto3.visible = true;
        DrakmaFoto3.alphaBlendTo(255,350);
        DrakmaButtonMenuSiguiente2.visible = false;
        DrakmaButtonMenuSiguiente3.visible = true;
        DrakmaButtonMenuAnterior2.visible = true;
        DrakmaButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function DrakmaAnterior2(){
        DrakmaFoto2.visible = true;
        DrakmaFoto2.alphaBlendTo(255,350);
        DrakmaFoto3.visible = false;
        DrakmaFoto3.alphaBlend = 0;
        DrakmaButtonMenuSiguiente2.visible = true;
        DrakmaButtonMenuSiguiente3.visible = false;
        DrakmaButtonMenuAnterior2.visible = false;
        DrakmaButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function DrakmaSiguiente3(){
        DrakmaFoto3.visible = false;
        DrakmaFoto3.alphaBlend = 0;
        DrakmaFoto4.visible = true;
        DrakmaFoto4.alphaBlendTo(255,350);
        DrakmaButtonMenuSiguiente3.visible = false;
        DrakmaButtonMenuSiguiente4.visible = true;
        DrakmaButtonMenuAnterior3.visible = true;
        DrakmaButtonMenuAnterior2.visible = false;
        playsound('Click.wav');
}

function DrakmaAnterior3(){
        DrakmaFoto3.visible = true;
        DrakmaFoto3.alphaBlendTo(255,350);
        DrakmaFoto4.visible = false;
        DrakmaFoto4.alphaBlend = 0;
        DrakmaButtonMenuSiguiente3.visible = true;
        DrakmaButtonMenuSiguiente4.visible = false;
        DrakmaButtonMenuAnterior3.visible = false;
        DrakmaButtonMenuAnterior2.visible = true;
        playsound('Click.wav');
}

function DrakmaSiguiente4(){
        DrakmaFoto4.visible = false;
        DrakmaFoto4.alphaBlend = 0;
        DrakmaFoto5.visible = true;
        DrakmaFoto5.alphaBlendTo(255,350);
        DrakmaButtonMenuSiguiente4.visible = false;
        DrakmaButtonMenuSiguiente5.visible = true;
        DrakmaButtonMenuAnterior4.visible = true;
        DrakmaButtonMenuAnterior3.visible = false;
        playsound('Click.wav');
}

function DrakmaAnterior4(){
        DrakmaFoto4.visible = true;
        DrakmaFoto4.alphaBlendTo(255,350);
        DrakmaFoto5.visible = false;
        DrakmaFoto5.alphaBlend = 0;
        DrakmaButtonMenuSiguiente4.visible = true;
        DrakmaButtonMenuSiguiente5.visible = false;
        DrakmaButtonMenuAnterior4.visible = false;
        DrakmaButtonMenuAnterior3.visible = true;
        playsound('Click.wav');
}

function DrakmaSiguiente5(){
        DrakmaFoto5.visible = false;
        DrakmaFoto5.alphaBlend = 0;
        DrakmaFoto6.visible = true;
        DrakmaFoto6.alphaBlendTo(255,350);
        DrakmaButtonMenuSiguiente5.visible = false;
        DrakmaButtonMenuAnterior5.visible = true;
        playsound('Click.wav');
}

function DrakmaAnterior5(){
        DrakmaFoto5.visible = true;
        DrakmaFoto5.alphaBlendTo(255,350);
        DrakmaFoto6.visible = false;
        DrakmaFoto6.alphaBlend = 0;
        DrakmaButtonMenuSiguiente5.visible = true;
        DrakmaButtonMenuAnterior5.visible = false;
        playsound('Click.wav');
}

function DrakmaMostrarInicio(){
        DrakmaFoto6.visible = false;
        DrakmaFoto6.alphaBlend = 0;
        DrakmaFoto5.visible = false;
        DrakmaFoto5.alphaBlend = 0;
        DrakmaFoto4.visible = false;
        DrakmaFoto4.alphaBlend = 0;
        DrakmaFoto3.visible = false;
        DrakmaFoto3.alphaBlend = 0;
        DrakmaFoto2.visible = false;
        DrakmaFoto2.alphaBlend = 0;
        DrakmaFoto1.visible = true;
        DrakmaFoto1.alphaBlendTo(255,350);
        DrakmaButtonMenuSiguiente5.visible = false;
        DrakmaButtonMenuSiguiente4.visible = false;
        DrakmaButtonMenuSiguiente3.visible = false;
        DrakmaButtonMenuSiguiente2.visible = false;
        DrakmaButtonMenuSiguiente1.visible = true;
        DrakmaButtonMenuAnterior1.visible = false;
        DrakmaButtonMenuAnterior2.visible = false;
        DrakmaButtonMenuAnterior3.visible = false;
        DrakmaButtonMenuAnterior4.visible = false;
        DrakmaButtonMenuAnterior5.visible = false;
        playsound('Click.wav');
}

function DaRkInnTimerMenuDarkling(){
        playsound('Click.wav');
        Darklingview.alphaBlendTo(255,500);
        view.timerInterval = 0;
}

function DarklingViewAlpha(){
        if(Darklingview.alphaBlend==255){
                     BackMenuFotoInfoDarkling.moveTo(138,55,350);
        }
}

function BackMenuFotoInfoDarklingMoves(){
        DarklingFoto1.alphaBlendTo(255,400);
        DarklingNickBack.moveTo(52,194,650);
        DarklingNickBack.alphaBlendTo(80,600);
}

function DarklingNickBackMoves(){
        DarklingNickBack.moveTo(52,55,1200);
        DarklingNickBack.alphaBlendTo(255,1200);
}

function DarklingSiguiente1(){
        DarklingFoto1.visible = false;
        DarklingFoto1.alphaBlend = 0;
        DarklingFoto2.visible = true;
        DarklingFoto2.alphaBlendTo(255,350);
        DarklingButtonMenuSiguiente1.visible = false;
        DarklingButtonMenuSiguiente2.visible = true;
        DarklingButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function DarklingAnterior1(){
        DarklingFoto1.visible = true;
        DarklingFoto1.alphaBlendTo(255,350);
        DarklingFoto2.visible = false;
        DarklingFoto2.alphaBlend = 0;
        DarklingButtonMenuSiguiente1.visible = true;
        DarklingButtonMenuSiguiente2.visible = false;
        DarklingButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function DarklingSiguiente2(){
        DarklingFoto2.visible = false;
        DarklingFoto2.alphaBlend = 0;
        DarklingFoto3.visible = true;
        DarklingFoto3.alphaBlendTo(255,350);
        DarklingButtonMenuSiguiente2.visible = false;
        DarklingButtonMenuSiguiente3.visible = true;
        DarklingButtonMenuAnterior2.visible = true;
        DarklingButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function DarklingAnterior2(){
        DarklingFoto2.visible = true;
        DarklingFoto2.alphaBlendTo(255,350);
        DarklingFoto3.visible = false;
        DarklingFoto3.alphaBlend = 0;
        DarklingButtonMenuSiguiente2.visible = true;
        DarklingButtonMenuSiguiente3.visible = false;
        DarklingButtonMenuAnterior2.visible = false;
        DarklingButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function DarklingSiguiente3(){
        DarklingFoto3.visible = false;
        DarklingFoto3.alphaBlend = 0;
        DarklingFoto4.visible = true;
        DarklingFoto4.alphaBlendTo(255,350);
        DarklingButtonMenuSiguiente3.visible = false;
        DarklingButtonMenuSiguiente4.visible = true;
        DarklingButtonMenuAnterior3.visible = true;
        DarklingButtonMenuAnterior2.visible = false;
        playsound('Click.wav');
}

function DarklingAnterior3(){
        DarklingFoto3.visible = true;
        DarklingFoto3.alphaBlendTo(255,350);
        DarklingFoto4.visible = false;
        DarklingFoto4.alphaBlend = 0;
        DarklingButtonMenuSiguiente3.visible = true;
        DarklingButtonMenuSiguiente4.visible = false;
        DarklingButtonMenuAnterior3.visible = false;
        DarklingButtonMenuAnterior2.visible = true;
        playsound('Click.wav');
}

function DarklingSiguiente4(){
        DarklingFoto4.visible = false;
        DarklingFoto4.alphaBlend = 0;
        DarklingFoto5.visible = true;
        DarklingFoto5.alphaBlendTo(255,350);
        DarklingButtonMenuSiguiente4.visible = false;
        DarklingButtonMenuSiguiente5.visible = true;
        DarklingButtonMenuAnterior4.visible = true;
        DarklingButtonMenuAnterior3.visible = false;
        playsound('Click.wav');
}

function DarklingAnterior4(){
        DarklingFoto4.visible = true;
        DarklingFoto4.alphaBlendTo(255,350);
        DarklingFoto5.visible = false;
        DarklingFoto5.alphaBlend = 0;
        DarklingButtonMenuSiguiente4.visible = true;
        DarklingButtonMenuSiguiente5.visible = false;
        DarklingButtonMenuAnterior4.visible = false;
        DarklingButtonMenuAnterior3.visible = true;
        playsound('Click.wav');
}

function DarklingSiguiente5(){
        DarklingFoto5.visible = false;
        DarklingFoto5.alphaBlend = 0;
        DarklingFoto6.visible = true;
        DarklingFoto6.alphaBlendTo(255,350);
        DarklingButtonMenuSiguiente5.visible = false;
        DarklingButtonMenuAnterior5.visible = true;
        playsound('Click.wav');
}

function DarklingAnterior5(){
        DarklingFoto5.visible = true;
        DarklingFoto5.alphaBlendTo(255,350);
        DarklingFoto6.visible = false;
        DarklingFoto6.alphaBlend = 0;
        DarklingButtonMenuSiguiente5.visible = true;
        DarklingButtonMenuAnterior5.visible = false;
        playsound('Click.wav');
}

function DarklingMostrarInicio(){
        DarklingFoto6.visible = false;
        DarklingFoto6.alphaBlend = 0;
        DarklingFoto5.visible = false;
        DarklingFoto5.alphaBlend = 0;
        DarklingFoto4.visible = false;
        DarklingFoto4.alphaBlend = 0;
        DarklingFoto3.visible = false;
        DarklingFoto3.alphaBlend = 0;
        DarklingFoto2.visible = false;
        DarklingFoto2.alphaBlend = 0;
        DarklingFoto1.visible = true;
        DarklingFoto1.alphaBlendTo(255,350);
        DarklingButtonMenuSiguiente5.visible = false;
        DarklingButtonMenuSiguiente4.visible = false;
        DarklingButtonMenuSiguiente3.visible = false;
        DarklingButtonMenuSiguiente2.visible = false;
        DarklingButtonMenuSiguiente1.visible = true;
        DarklingButtonMenuAnterior1.visible = false;
        DarklingButtonMenuAnterior2.visible = false;
        DarklingButtonMenuAnterior3.visible = false;
        DarklingButtonMenuAnterior4.visible = false;
        DarklingButtonMenuAnterior5.visible = false;
        playsound('Click.wav');
}

function DaRkInnTimerMenuKkonne(){
        playsound('Click.wav');
        Kkonneview.alphaBlendTo(255,500);
        view.timerInterval = 0;
}

function KkonneViewAlpha(){
        if(Kkonneview.alphaBlend==255){
                     BackMenuFotoInfoKkonne.moveTo(138,55,350);
        }
}

function BackMenuFotoInfoKkonneMoves(){
        KkonneFoto1.alphaBlendTo(255,400);
        KkonneNickBack.moveTo(52,194,650);
        KkonneNickBack.alphaBlendTo(80,600);
}

function KkonneNickBackMoves(){
        KkonneNickBack.moveTo(52,55,1200);
        KkonneNickBack.alphaBlendTo(255,1200);
}

function KkonneSiguiente1(){
        KkonneFoto1.visible = false;
        KkonneFoto1.alphaBlend = 0;
        KkonneFoto2.visible = true;
        KkonneFoto2.alphaBlendTo(255,350);
        KkonneButtonMenuSiguiente1.visible = false;
        KkonneButtonMenuSiguiente2.visible = true;
        KkonneButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function KkonneAnterior1(){
        KkonneFoto1.visible = true;
        KkonneFoto1.alphaBlendTo(255,350);
        KkonneFoto2.visible = false;
        KkonneFoto2.alphaBlend = 0;
        KkonneButtonMenuSiguiente1.visible = true;
        KkonneButtonMenuSiguiente2.visible = false;
        KkonneButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function KkonneSiguiente2(){
        KkonneFoto2.visible = false;
        KkonneFoto2.alphaBlend = 0;
        KkonneFoto3.visible = true;
        KkonneFoto3.alphaBlendTo(255,350);
        KkonneButtonMenuSiguiente2.visible = false;
        KkonneButtonMenuSiguiente3.visible = true;
        KkonneButtonMenuAnterior2.visible = true;
        KkonneButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function KkonneAnterior2(){
        KkonneFoto2.visible = true;
        KkonneFoto2.alphaBlendTo(255,350);
        KkonneFoto3.visible = false;
        KkonneFoto3.alphaBlend = 0;
        KkonneButtonMenuSiguiente2.visible = true;
        KkonneButtonMenuSiguiente3.visible = false;
        KkonneButtonMenuAnterior2.visible = false;
        KkonneButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function KkonneSiguiente3(){
        KkonneFoto3.visible = false;
        KkonneFoto3.alphaBlend = 0;
        KkonneFoto4.visible = true;
        KkonneFoto4.alphaBlendTo(255,350);
        KkonneButtonMenuSiguiente3.visible = false;
        KkonneButtonMenuSiguiente4.visible = true;
        KkonneButtonMenuAnterior3.visible = true;
        KkonneButtonMenuAnterior2.visible = false;
        playsound('Click.wav');
}

function KkonneAnterior3(){
        KkonneFoto3.visible = true;
        KkonneFoto3.alphaBlendTo(255,350);
        KkonneFoto4.visible = false;
        KkonneFoto4.alphaBlend = 0;
        KkonneButtonMenuSiguiente3.visible = true;
        KkonneButtonMenuSiguiente4.visible = false;
        KkonneButtonMenuAnterior3.visible = false;
        KkonneButtonMenuAnterior2.visible = true;
        playsound('Click.wav');
}

function KkonneSiguiente4(){
        KkonneFoto4.visible = false;
        KkonneFoto4.alphaBlend = 0;
        KkonneFoto5.visible = true;
        KkonneFoto5.alphaBlendTo(255,350);
        KkonneButtonMenuSiguiente4.visible = false;
        KkonneButtonMenuSiguiente5.visible = true;
        KkonneButtonMenuAnterior4.visible = true;
        KkonneButtonMenuAnterior3.visible = false;
        playsound('Click.wav');
}

function KkonneAnterior4(){
        KkonneFoto4.visible = true;
        KkonneFoto4.alphaBlendTo(255,350);
        KkonneFoto5.visible = false;
        KkonneFoto5.alphaBlend = 0;
        KkonneButtonMenuSiguiente4.visible = true;
        KkonneButtonMenuSiguiente5.visible = false;
        KkonneButtonMenuAnterior4.visible = false;
        KkonneButtonMenuAnterior3.visible = true;
        playsound('Click.wav');
}

function KkonneSiguiente5(){
        KkonneFoto5.visible = false;
        KkonneFoto5.alphaBlend = 0;
        KkonneFoto6.visible = true;
        KkonneFoto6.alphaBlendTo(255,350);
        KkonneButtonMenuSiguiente5.visible = false;
        KkonneButtonMenuAnterior5.visible = true;
        playsound('Click.wav');
}

function KkonneAnterior5(){
        KkonneFoto5.visible = true;
        KkonneFoto5.alphaBlendTo(255,350);
        KkonneFoto6.visible = false;
        KkonneFoto6.alphaBlend = 0;
        KkonneButtonMenuSiguiente5.visible = true;
        KkonneButtonMenuAnterior5.visible = false;
        playsound('Click.wav');
}

function KkonneMostrarInicio(){
        KkonneFoto6.visible = false;
        KkonneFoto6.alphaBlend = 0;
        KkonneFoto5.visible = false;
        KkonneFoto5.alphaBlend = 0;
        KkonneFoto4.visible = false;
        KkonneFoto4.alphaBlend = 0;
        KkonneFoto3.visible = false;
        KkonneFoto3.alphaBlend = 0;
        KkonneFoto2.visible = false;
        KkonneFoto2.alphaBlend = 0;
        KkonneFoto1.visible = true;
        KkonneFoto1.alphaBlendTo(255,350);
        KkonneButtonMenuSiguiente5.visible = false;
        KkonneButtonMenuSiguiente4.visible = false;
        KkonneButtonMenuSiguiente3.visible = false;
        KkonneButtonMenuSiguiente2.visible = false;
        KkonneButtonMenuSiguiente1.visible = true;
        KkonneButtonMenuAnterior1.visible = false;
        KkonneButtonMenuAnterior2.visible = false;
        KkonneButtonMenuAnterior3.visible = false;
        KkonneButtonMenuAnterior4.visible = false;
        KkonneButtonMenuAnterior5.visible = false;
        playsound('Click.wav');
}

function DaRkInnTimerMenuServicios(){
        playsound('Click.wav');
        Serviciosview.alphaBlendTo(255,500);
        view.timerInterval = 0;
}

function ServiciosViewAlpha(){
        if(Serviciosview.alphaBlend==255){
                     ServiciosFoto1.visible = true;
                     ServiciosFoto1.alphaBlendTo(255,350);
        }
}

function ServiciosSiguiente1(){
        ServiciosFoto1.visible = false;
        ServiciosFoto1.alphaBlend = 0;
        ServiciosFoto2.visible = true;
        ServiciosFoto2.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente1.visible = false;
        ServiciosButtonMenuSiguiente2.visible = true;
        ServiciosButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior1(){
        ServiciosFoto1.visible = true;
        ServiciosFoto1.alphaBlendTo(255,350);
        ServiciosFoto2.visible = false;
        ServiciosFoto2.alphaBlend = 0;
        ServiciosButtonMenuSiguiente1.visible = true;
        ServiciosButtonMenuSiguiente2.visible = false;
        ServiciosButtonMenuAnterior1.visible = false;
        playsound('Click.wav');
}

function ServiciosSiguiente2(){
        ServiciosFoto2.visible = false;
        ServiciosFoto2.alphaBlend = 0;
        ServiciosFoto3.visible = true;
        ServiciosFoto3.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente2.visible = false;
        ServiciosButtonMenuSiguiente3.visible = true;
        ServiciosButtonMenuAnterior1.visible = false;
        ServiciosButtonMenuAnterior2.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior2(){
        ServiciosFoto2.visible = true;
        ServiciosFoto2.alphaBlendTo(255,350);
        ServiciosFoto3.visible = false;
        ServiciosFoto3.alphaBlend = 0;
        ServiciosButtonMenuSiguiente3.visible = false;
        ServiciosButtonMenuSiguiente2.visible = true;
        ServiciosButtonMenuAnterior2.visible = false;
        ServiciosButtonMenuAnterior1.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente3(){
        ServiciosFoto3.visible = false;
        ServiciosFoto3.alphaBlend = 0;
        ServiciosFoto4.visible = true;
        ServiciosFoto4.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente3.visible = false;
        ServiciosButtonMenuSiguiente4.visible = true;
        ServiciosButtonMenuAnterior2.visible = false;
        ServiciosButtonMenuAnterior3.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior3(){
        ServiciosFoto4.visible = false;
        ServiciosFoto4.alphaBlend = 0;
        ServiciosFoto3.visible = true;
        ServiciosFoto3.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente4.visible = false;
        ServiciosButtonMenuSiguiente3.visible = true;
        ServiciosButtonMenuAnterior3.visible = false;
        ServiciosButtonMenuAnterior2.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente4(){
        ServiciosFoto4.visible = false;
        ServiciosFoto4.alphaBlend = 0;
        ServiciosFoto5.visible = true;
        ServiciosFoto5.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente4.visible = false;
        ServiciosButtonMenuSiguiente5.visible = true;
        ServiciosButtonMenuAnterior3.visible = false;
        ServiciosButtonMenuAnterior4.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior4(){
        ServiciosFoto5.visible = false;
        ServiciosFoto5.alphaBlend = 0;
        ServiciosFoto4.visible = true;
        ServiciosFoto4.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente5.visible = false;
        ServiciosButtonMenuSiguiente4.visible = true;
        ServiciosButtonMenuAnterior4.visible = false;
        ServiciosButtonMenuAnterior3.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente5(){
        ServiciosFoto5.visible = false;
        ServiciosFoto5.alphaBlend = 0;
        ServiciosFoto6.visible = true;
        ServiciosFoto6.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente5.visible = false;
        ServiciosButtonMenuSiguiente6.visible = true;
        ServiciosButtonMenuAnterior4.visible = false;
        ServiciosButtonMenuAnterior5.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior5(){
        ServiciosFoto6.visible = false;
        ServiciosFoto6.alphaBlend = 0;
        ServiciosFoto5.visible = true;
        ServiciosFoto5.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente6.visible = false;
        ServiciosButtonMenuSiguiente5.visible = true;
        ServiciosButtonMenuAnterior5.visible = false;
        ServiciosButtonMenuAnterior4.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente6(){
        ServiciosFoto6.visible = false;
        ServiciosFoto6.alphaBlend = 0;
        ServiciosFoto7.visible = true;
        ServiciosFoto7.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente6.visible = false;
        ServiciosButtonMenuSiguiente7.visible = true;
        ServiciosButtonMenuAnterior5.visible = false;
        ServiciosButtonMenuAnterior6.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior6(){
        ServiciosFoto7.visible = false;
        ServiciosFoto7.alphaBlend = 0;
        ServiciosFoto6.visible = true;
        ServiciosFoto6.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente7.visible = false;
        ServiciosButtonMenuSiguiente6.visible = true;
        ServiciosButtonMenuAnterior6.visible = false;
        ServiciosButtonMenuAnterior5.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente7(){
        ServiciosFoto7.visible = false;
        ServiciosFoto7.alphaBlend = 0;
        ServiciosFoto8.visible = true;
        ServiciosFoto8.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente7.visible = false;
        ServiciosButtonMenuSiguiente8.visible = true;
        ServiciosButtonMenuAnterior6.visible = false;
        ServiciosButtonMenuAnterior7.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior7(){
        ServiciosFoto8.visible = false;
        ServiciosFoto8.alphaBlend = 0;
        ServiciosFoto7.visible = true;
        ServiciosFoto7.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente8.visible = false;
        ServiciosButtonMenuSiguiente7.visible = true;
        ServiciosButtonMenuAnterior7.visible = false;
        ServiciosButtonMenuAnterior6.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente8(){
        ServiciosFoto8.visible = false;
        ServiciosFoto8.alphaBlend = 0;
        ServiciosFoto9.visible = true;
        ServiciosFoto9.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente8.visible = false;
        ServiciosButtonMenuSiguiente9.visible = true;
        ServiciosButtonMenuAnterior7.visible = false;
        ServiciosButtonMenuAnterior8.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior8(){
        ServiciosFoto9.visible = false;
        ServiciosFoto9.alphaBlend = 0;
        ServiciosFoto8.visible = true;
        ServiciosFoto8.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente9.visible = false;
        ServiciosButtonMenuSiguiente8.visible = true;
        ServiciosButtonMenuAnterior8.visible = false;
        ServiciosButtonMenuAnterior7.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente9(){
        ServiciosFoto9.visible = false;
        ServiciosFoto9.alphaBlend = 0;
        ServiciosFoto10.visible = true;
        ServiciosFoto10.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente9.visible = false;
        ServiciosButtonMenuSiguiente10.visible = true;
        ServiciosButtonMenuAnterior8.visible = false;
        ServiciosButtonMenuAnterior9.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior9(){
        ServiciosFoto10.visible = false;
        ServiciosFoto10.alphaBlend = 0;
        ServiciosFoto9.visible = true;
        ServiciosFoto9.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente10.visible = false;
        ServiciosButtonMenuSiguiente9.visible = true;
        ServiciosButtonMenuAnterior9.visible = false;
        ServiciosButtonMenuAnterior8.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente10(){
        ServiciosFoto10.visible = false;
        ServiciosFoto10.alphaBlend = 0;
        ServiciosFoto11.visible = true;
        ServiciosFoto11.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente10.visible = false;
        ServiciosButtonMenuSiguiente11.visible = true;
        ServiciosButtonMenuAnterior9.visible = false;
        ServiciosButtonMenuAnterior10.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior10(){
        ServiciosFoto11.visible = false;
        ServiciosFoto11.alphaBlend = 0;
        ServiciosFoto10.visible = true;
        ServiciosFoto10.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente11.visible = false;
        ServiciosButtonMenuSiguiente10.visible = true;
        ServiciosButtonMenuAnterior10.visible = false;
        ServiciosButtonMenuAnterior9.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente11(){
        ServiciosFoto11.visible = false;
        ServiciosFoto11.alphaBlend = 0;
        ServiciosFoto12.visible = true;
        ServiciosFoto12.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente11.visible = false;
        ServiciosButtonMenuSiguiente12.visible = true;
        ServiciosButtonMenuAnterior10.visible = false;
        ServiciosButtonMenuAnterior11.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior11(){
        ServiciosFoto12.visible = false;
        ServiciosFoto12.alphaBlend = 0;
        ServiciosFoto11.visible = true;
        ServiciosFoto11.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente12.visible = false;
        ServiciosButtonMenuSiguiente11.visible = true;
        ServiciosButtonMenuAnterior11.visible = false;
        ServiciosButtonMenuAnterior10.visible = true;
        playsound('Click.wav');
}

function ServiciosSiguiente12(){
        ServiciosFoto12.visible = false;
        ServiciosFoto12.alphaBlend = 0;
        ServiciosFoto13.visible = true;
        ServiciosFoto13.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente12.visible = false;
        ServiciosButtonMenuAnterior11.visible = false;
        ServiciosButtonMenuAnterior12.visible = true;
        playsound('Click.wav');
}

function ServiciosAnterior12(){
        ServiciosFoto13.visible = false;
        ServiciosFoto13.alphaBlend = 0;
        ServiciosFoto12.visible = true;
        ServiciosFoto12.alphaBlendTo(255,350);
        ServiciosButtonMenuSiguiente12.visible = true;
        ServiciosButtonMenuAnterior12.visible = false;
        ServiciosButtonMenuAnterior11.visible = true;
        playsound('Click.wav');
}

function ServiciosMostrarInicio(){
        ServiciosFoto13.visible = false;
        ServiciosFoto13.alphaBlend = 0;
          ServiciosFoto12.visible = false;
          ServiciosFoto12.alphaBlend = 0;
            ServiciosFoto11.visible = false;
            ServiciosFoto11.alphaBlend = 0;
              ServiciosFoto10.visible = false;
              ServiciosFoto10.alphablend = 0;
                ServiciosFoto9.visible = false;
                ServiciosFoto9.alphaBlend = 0;
                  ServiciosFoto8.visible = false;
                  ServiciosFoto8.alphaBlend = 0;
                    ServiciosFoto7.visible = false;
                    ServiciosFoto7.alphaBlend = 0;
                      ServiciosFoto6.visible = false;
                      ServiciosFoto6.alphaBlend = 0;
                        ServiciosFoto5.visible = false;
                        ServiciosFoto5.alphaBlend = 0;
                          ServiciosFoto4.visible = false;
                          ServiciosFoto4.alphaBlend = 0;
                            ServiciosFoto3.visible = false;
                            ServiciosFoto3.alphaBlend = 0;
                              ServiciosFoto2.visible = false;
                              ServiciosFoto2.alphaBlend = 0;
                                ServiciosFoto1.visible = true;
                                ServiciosFoto1.alphaBlendTo(255,350);
     ServiciosButtonMenuAnterior12.visible = false;
       ServiciosButtonMenuAnterior11.visible = false;
         ServiciosButtonMenuAnterior10.visible = false;
           ServiciosButtonMenuAnterior9.visible = false;
             ServiciosButtonMenuAnterior8.visible = false;
               ServiciosButtonMenuAnterior7.visible = false;
                 ServiciosButtonMenuAnterior6.visible = false;
                   ServiciosButtonMenuAnterior5.visible = false;
                     ServiciosButtonMenuAnterior4.visible = false;
                       ServiciosButtonMenuAnterior3.visible = false;
                         ServiciosButtonMenuAnterior2.visible = false;
                           ServiciosButtonMenuAnterior1.visible = false;
      ServiciosButtonMenuSiguiente12.visible = false;
        ServiciosButtonMenuSiguiente11.visible = false;
          ServiciosButtonMenuSiguiente10.visible = false;
            ServiciosButtonMenuSiguiente9.visible = false;
              ServiciosButtonMenuSiguiente8.visible = false;
                ServiciosButtonMenuSiguiente7.visible = false;
                  ServiciosButtonMenuSiguiente6.visible = false;
                    ServiciosButtonMenuSiguiente5.visible = false;
                      ServiciosButtonMenuSiguiente4.visible = false;
                        ServiciosButtonMenuSiguiente3.visible = false;
                          ServiciosButtonMenuSiguiente2.visible = false;
                            ServiciosButtonMenuSiguiente1.visible = true;
                                       playsound('Click.wav');
}
