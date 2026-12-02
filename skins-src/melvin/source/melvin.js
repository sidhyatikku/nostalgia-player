/*
    ©2000 Averett&Associates. All rights reserved.
*/

var vis = 0;
var vid = 1;
var currentPane = 0;
var vidIsRunning = false;
var temp =false;
var hold = false;


function Init()
{
    
    viss.currentEffectType = mediacenter.effectType;
    viss.currentPreset = mediacenter.effectPreset;  
    plst.setColumnResizeMode(0, "Stretches");
    OnOpenStateChange();
    OnPlayStateChange();
}

function OnClose()
{
    mediacenter.effectType = viss.currentEffectType;
    mediacenter.effectPreset = viss.currentPreset;
}

function OnOpenStateChange()
{  
     if(player.OpenState == osMediaOpen)
    {
        vidIsRunning =
            (player.currentMedia.ImageSourceWidth>0);
        SetVisibility(vidIsRunning?vid:vis);
    } 
  }

function OnPlayStateChange()
{   reset();       
 
 switch(player.PlayState)
    {
    case psStopped:
        viss.visible = false; 
        eyeclosed(); 
        break;
    case psPaused:
        viss.visible = false; 
        eyeclosed();
        break;
    case psPlaying:
       viss.visible = !vidIsRunning; 
       eyes();        
       break;
    }
}

function SetVisibility(newPane)
{

    switch(newPane)
    {
    case vis:
        viss.visible = true;
        vidd.visible =false;
        break;
     case vid:
        vidd.visible = true;
        viss.visible = false;
        if (base.visible==false)
            {shrink();}
        break;
   
    }

    currentPane = newPane;
}

function shrink()
{    
   
view.height = (base.visible ? 130 : 336);
view.width = (base.visible ? 280 :440 );
little.visible=!little.visible;
base.visible=!base.visible;
lw.visible=rw.visible=!lw.visible;
lefteye.visible=righteye.visible=x.visible=y.visible=!lefteye.visible;

if (little.visible == true)
  {leftlo.visible=leftlo.enabled= false;
   lefthi.visible=lefthi.enabled= false;
   eqtr.visible=eqtr.enabled=false;
   eqtrs.visible=eqtrs.enabled=false;
   rightllo.visible=rightllo.enabled=false;
   righthi.visible=righthi.enabled=false;  
   pltr.visible=pltr.enabled=false; 
   }
 else
 {leftlo.visible=leftlo.enabled= true;
 rightllo.visible=rightllo.enabled=true;}
   
}


function AdjustAudio()
{
    eq.gainLevel2 = (8*bass.value +   treble.value)/9;
    eq.gainLevel3 = (7*bass.value + 2*treble.value)/9;
    eq.gainLevel4 = (6*bass.value + 3*treble.value)/9;
    eq.gainLevel5 = (5*bass.value + 4*treble.value)/9;
    eq.gainLevel6 = (4*bass.value + 5*treble.value)/9;
    eq.gainLevel7 = (3*bass.value + 6*treble.value)/9;
    eq.gainLevel8 = (2*bass.value + 7*treble.value)/9;
    eq.gainLevel9 = (  bass.value + 8*treble.value)/9;
}


function Move()
{   righthi.visible=righthi.enabled=!righthi.visible;
    rightllo.visible=rightllo.enabled=!rightllo.visible;
    pltr.visible=pltr.enabled=!pltr.visible;
   
}

function Move2()
{
     leftlo.visible=leftlo.enabled=!leftlo.visible;
     lefthi.visible=lefthi.enabled=!lefthi.visible;
     eqtr.visible=eqtr.enabled=!eqtr.visible;
     eqtrs.visible=eqtrs.enabled=!eqtrs.visible;
     hold=!hold;
}

function freak ()
{
    reye.moveto(7,19,100);
    leye.moveto(7,19,100); 
    onendmove(righteye.backgroundimage="rfreak.gif",lefteye.backgroundimage="lfreak.gif");
}

function minimove()
{
 reye.moveto(5,19,500);
 leye.moveto(5,19,500);
}

function resetl()
{
    lleye.moveto(1,2,100);
     rleye.moveto(1,2,100);
}
function lmini()
{
     lleye.moveto(-2,4,100);
     rleye.moveto(-2,4,100);
}

function lclose()
{
     lleye.moveto(4,4,100);
     rleye.moveto(4,4,100);
}

function downl()
{
     lleye.moveto(0,5,100);
     rleye.moveto(0,5,100);
}
 
function downr()
{
     lleye.moveto(2,5,100);
     rleye.moveto(2,5,100);
}

function crossem()
{
     lleye.moveto(4,4,100);
     rleye.moveto(-2,4,100);
}

function reset()
{
   righteye.backgroundimage="righteye.gif";
   lefteye.backgroundimage="lefteye.gif";
   reye.moveto(6,9,500);
   leye.moveto(6,9,500); 
}

function plstmove()
{
  leye.moveto(8,19,500);
  reye.moveto(7,19,500);
  
}

function eqmove()
{
  reye.moveto(4,19,500);
  leye.moveto(6,19,500); 
}

function skmove()
{
  reye.moveto(-1,19,500);
  leye.moveto(13,19,500); 
}

function stmove()
{
  reye.moveto(13,20,500);
  leye.moveto(13,19,500); 
}

function plmove()
{
  reye.moveto(4,19,500);
  leye.moveto(4,20,500); 
}

function rhimove()
{
  reye.moveto(14,13,500);
  leye.moveto(14,12,500); 

}

function lhimove()
{
  reye.moveto(-1,12,500);
  leye.moveto(-1,13,500); 
}

function resmove()
{
 reye.moveto(2,16,500);
 leye.moveto(2,17,500);
}

function lhimoves()
{
  reye.moveto(-1,14,500);
  leye.moveto(-1,15,500); 
}

function nxhimove()
{
reye.moveto(14,16,500);
leye.moveto(14,15,500); 
}

function plhimove()
{
reye.moveto(14,18,500);
leye.moveto(14,17,500); 
}
function eyes()
{
 if (temp==true)
  {
   eyeclose1.moveto(1,-28,1500); 
   eyeclose2.moveto(1,-28,1500); 
   } 
 else
    {
      eyelid.moveto(1,1,1000); 
      eyelid2.moveto(1,1,1000);}

  temp=false;
}

function eyeclosed()
{
 eyeclose1.moveto(1,1,1500); 
 eyeclose2.moveto(1,1,1500);
  temp=true; 
}




