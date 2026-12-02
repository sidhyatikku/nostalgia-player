var vis = 0;
var vid = 1;
var currentPane = 0;
var vidIsRunning = false;
var eqhold = false;
var plhold = false;
var vhold = false;

function Init()
{
    
    viss.currentEffectType = mediacenter.effectType;
    viss.currentPreset = mediacenter.effectPreset;  
    plst.setColumnResizeMode(0, "Stretches");
    plst.setColumnResizeMode(1, "AutoSizeData");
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
{         
     stat.left= 290;
    stat.width=55;
 switch(player.PlayState)
    {
    case psStopped:
        viss.visible = false; 
        break;
    case psPaused:
        viss.visible = false; 
        break;
    case psPlaying:
       viss.visible = !vidIsRunning; 
       stat.width=50;
       stat.left=290;      
       break;
    }
}

function eqMOVE()
{
    eqhold=!eqhold;  
    if (eqhold==true)
      {
        view.width=763;
	eqtr.visible=true;
        eqtr.moveto(510,0,1000);
        pltr.zindex=-3;
        eqtr.zindex=(plhold?-2:-3);
        plst.visible=false;
       }
    else{ 
     if ((pltr.left==510) & (pltr.zindex==-2))
         {pltr.zindex=-3;
          plst.visible=false;
          eqtr.zindex=-2;
          eqhold=true;
          }
     else
        {
	 eqtr.moveto(150,0,1000);
	 eqtr.onendmove(eqtr.visible = false);
         eqhold=false;}
     }
}

function Show()
{
     if ((pltr.left==510) & (eqtr.left==150)) 
       {
            plst.visible=true;
	    eqtr.visible=false;
       }
     if((pltr.left==510)&(pltr.zindex==-2))
        {
            plst.visible=true;
       }
}

function VidMove()
{
     vhold=!vhold;  
    if (vhold==true)
      {
        view.height=416;
        vitr.visible=true;
        vitr.moveto(74,215,1000);
       }
    else{ 
      vitr.moveto(74,104,1000);
      vidd.visible =false;
     }
}

function PlMOVE()
{
        plhold=!plhold;  
    if (plhold==true)
      {
        view.width=763;
        pltr.moveto(510,0,1000);
        pltr.zindex=(eqhold?-2:-3);
        eqtr.zindex=-3;
      
       }
    else{  
      if   ((eqtr.left==510)&(eqtr.zindex==-2))
         {eqtr.zindex=-3;
          pltr.zindex=-2;
          plst.visible=true;
          plhold=true;}
     else{
      pltr.moveto(150,0,1000);
      plst.visible=false;}
     }
}

function ShowVideo()
{
    if(vitr.top==104)
          {view.height=231;
            vitr.visible=false;
nextvis.enabled = true;}
           
else 
  {vidd.visible = true;
nextvis.enabled = false;}

}

function SetVisibility(newPane)
{

    switch(newPane)
    {
    case vis:
        viss.visible = true;
        vidd.visible =false;
        vitr.moveto(74,104,1000);
        vhold=false;
        break;
     case vid:
        view.height=416;
        vitr.visible=true;
        vitr.moveto(74,215,1000);
        viss.visible = false;
        vhold=true;       
        break;
   
    }

    currentPane = newPane;
}
