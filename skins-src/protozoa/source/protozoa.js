var EQIsOpen = false;

function moveEQ() {
  if (EQIsOpen) {
    eqbottom.moveTo(50,208,300);
    eqtop.moveTo(50,112,300);
    equalizer_pane.moveTo(60,158,300);
    equalizer_pane.visible = false;
    EQIsOpen = false;
    eqslidebottom.upToolTip = "View Equalizer";
    eqslidetop.upToolTip = "View Equalizer";
  } else {
    eqbottom.moveTo(0,258,300);
    eqtop.moveTo(0,62,300);
    equalizer_pane.moveTo(0,158,300);
    equalizer_pane.visible = true;
    EQIsOpen = true;
    eqslidebottom.upToolTip = "Hide Equalizer";
    eqslidetop.upToolTip = "Hide Equalizer";
  }
}


var PLIsOpen = false;

function movePL() {
  if (PLIsOpen) {
    plbottom.moveTo(188,208,100);
    pltop.moveTo(188,70,100);
    PLIsOpen = false;
    pl.visible = false
    plslidebottom.upToolTip = "View Playlist";
    plslidetop.upToolTip = "View Playlist";
  } else {
    plbottom.moveTo(188,278,100);
    pltop.moveTo(188,0,100);
    PLIsOpen = true;
    pl.visible=  true;
    plslidebottom.upToolTip = "Hide Playlist";
    plslidetop.upToolTip = "Hide Playlist";
  }
}


var visvisible=false;

function Vistoggle(){
  if (visvisible){
    viseffects.visible = false;
    visvisible=false;
  } else {
    viseffects.visible = true;
    visvisible=true;
  }
}


