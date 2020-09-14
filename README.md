# XNAT DXM Settings Plugin #

This is the XNAT DXM Settings plugin. Its purpose is to surface project-level settings that control the behavior of external upload applications such as the XNAT Desktop Client. 



# Building & Installing #

To build :

1. If you haven't already, clone this repository and cd to the newly cloned folder.
1. Build the plugin: `./gradlew jar` (on Windows, you can use the batch file: `gradlew.bat jar`). This should build the plugin in the file **build/libs/dxm-settings-plugin-0.1.0-SNAPSHOT.jar** (the version may differ based on updates to the code).
1. Copy the plugin jar to your plugins folder: `cp build/libs/dxm-settings-plugin-0.1.0-SNAPSHOT.jar /data/xnat/home/plugins`
1. Restart Tomcat and your plugin will become active in XNAT. 

