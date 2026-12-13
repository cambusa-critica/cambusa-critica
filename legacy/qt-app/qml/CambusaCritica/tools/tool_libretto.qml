import QtQuick 2.2
import QtQuick.Controls 1.1
import QtQuick.Controls.Styles 1.3
import Qt.labs.settings 1.0
import QtQuick.Window 2.0


Item  {
    width: mainWindow.width
    anchors.horizontalCenter: mainWindow.horizontalCenter


    ScrollView{
        id: scroll_view_id
        //width: mainWindow.width

        anchors.horizontalCenter: mainWindow.horizontalCenter
        anchors.fill: parent
        verticalScrollBarPolicy: Qt.ScrollBarAlwaysOff
        horizontalScrollBarPolicy: Qt.ScrollBarAlwaysOff

        Column{
            //anchors.fill: parent
            width: mainWindow.width
            spacing: 5
            //anchors.topMargin: parent.height/20

        Text{text: " "}
        Text {
            anchors.horizontalCenter: parent.horizontalCenter
            width: parent.width*0.85
            horizontalAlignment: Text.AlignJustify
            wrapMode: Text.Wrap
            text:"Cambusa Critica App ha creato un manuale cartaceo che include tutte le ricette e consigli per creare il tuo menù. Il libretto è stato realizzato in collaborazione con APeS, AGESCI, Cambuse Critiche e ATS Milano e della città Metropolitana. Puoi scaricare gratuitamente il manuale al link qui sotto!"
        }

        Text {
            anchors.horizontalCenter: parent.horizontalCenter
            id: link_Text
            text: '<html><style type="text/css"></style><a href="https://issuu.com/apes.segrate/docs/cambusecritiche-web">Scarica Libretto</a></html>'
            onLinkActivated: Qt.openUrlExternally(link)
        }

        Text{text: " "}

        Image{
                id: libretto_image
                anchors.horizontalCenter: parent.horizontalCenter
                source: "../images/copertina_icon_low.jpg"
                width: mainWindow.width
                fillMode: Image.PreserveAspectFit
        }

      }//end column
    }
}
