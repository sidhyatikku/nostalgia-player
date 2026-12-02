function OnOpenStateChange()
{
  if(player.OpenState == osMediaOpen)
    {
      UpdateMetadata();
    }
}

function UpdateMetadata()
{
    metadata.value =
        player.currentmedia.getiteminfo("#author");
    if(metadata.value == "")
    {
        metadata.value =
            player.currentmedia.getiteminfo("author");
    }
    var temp = player.currentmedia.name;
    if(temp != "")
    {
        if(metadata.value != "")
        {
            metadata.value +=  " -- ";
        }
        metadata.value += temp;
    }

}


