/*
 * web: dxmSettings.js
 * XNAT http://www.xnat.org
 * Copyright (c) 2005-2017, Washington University School of Medicine and Howard Hughes Medical Institute
 * All Rights Reserved
 *
 * Released under the Simplified BSD.
 */

/*!
 * Manage Site-wide Command Configs
 */

console.log('dxmSettings.js');

var XNAT = getObject(XNAT || {});
XNAT.plugin = getObject(XNAT.plugin || {});
XNAT.plugin.dxm = getObject(XNAT.plugin.dxm || {});

(function(factory){
    if (typeof define === 'function' && define.amd) {
        define(factory);
    }
    else if (typeof exports === 'object') {
        module.exports = factory();
    }
    else {
        return factory();
    }
}(function(){

    function spacer(width){
        return spawn('i.spacer', {
            style: {
                display: 'inline-block',
                width: width + 'px'
            }
        });
    }

    function errorHandler(e, title){
        console.log(e);
        title = (title) ? 'Error Found: '+ title : 'Error';
        var errormsg = (e.statusText) ? '<p><strong>Error ' + e.status + ': '+ e.statusText+'</strong></p><p>' + e.responseText + '</p>' : e;
        xmodal.alert({
            title: title,
            content: errormsg,
            okAction: function () {
                xmodal.closeAll();
            }
        });
    }

    function getUrlParams(){
        var paramObj = {};

        // get the querystring param, redacting the '?', then convert to an array separating on '&'
        var urlParams = window.location.search.substr(1,window.location.search.length);
        urlParams = urlParams.split('&');

        urlParams.forEach(function(param){
            // iterate over every key=value pair, and add to the param object
            param = param.split('=');
            paramObj[param[0]] = param[1];
        });

        return paramObj;
    }

    function getProjectId(){
        if (XNAT.data.context.projectID.length > 0) return XNAT.data.context.projectID;
        return getUrlParams().id;
    }

    var dxmSetting,
        undefined,
        rootUrl = XNAT.url.rootUrl,
        restUrl = XNAT.url.restUrl,
        csrfUrl = XNAT.url.csrfUrl,
        projectId = getProjectId();

    XNAT.plugin.dxm.dxmSetting = dxmSetting =
        getObject(XNAT.plugin.dxm.dxmSetting || {});

    dxmSetting.settingsList = [
        {
            name: 'require-date',
            label: 'Require Date Verification',
            url: '/data/projects/'+projectId+'/config/applet/require-date',
            default: 'false',
            element: 'switchbox'
        },
        {
            name: 'create-subject',
            label: 'Allow Uploader to Create Subject',
            url: '/data/config/applet/allow-create-subject',
            default: 'true',
            element: 'switchbox'
        },
        {
            name: 'allow-bulk-uploads',
            label: 'Allow Bulk Uploading',
            url: '/data/projects/'+projectId+'/config/applet/allow-bulk-upload',
            default: 'true',
            element: 'switchbox'
        },
        {
            name: 'labeling-scheme',
            label: 'Default Labeling Scheme',
            url: '/data/projects/'+projectId+'/config/applet/default-labeling-scheme',
            default: '',
            element: 'text'
        },
        {
            name: 'labeling-hash',
            label: 'Hash Function for Labeling (Optional)',
            url: '/data/projects/'+projectId+'/config/applet/labeling-hash',
            default: '',
            element: 'text'
        }
    ];

    dxmSetting.postSetting = function(setting,val){
        if (!setting || !val) return false;
        XNAT.xhr.putJSON({
            url: csrfUrl(setting.url+'?inbody=true&accept-not-found=true'),
            data: val,
            processData: false,
            fail: function(e){
                errorHandler(e,'Cannot update setting for '+setting.name);
            },
            success: function(data){
                XNAT.ui.banner.top(2000,'Updated setting for '+setting.name,'success');
            }
        });
    };

    var populateSettings = function(){
        var container = $(document).find('#dxm-settings');
        container.empty();

        function parseResult(data){
            if (data.ResultSet) {
                return data.ResultSet.Result[0].contents || "false";
            }
            return data;
        }

        function renderSetting(setting){
            var input = XNAT.ui.panel.input.text({
                name: setting.name,
                label: setting.label,
            });
            container.append(spawn('!',input.element));
        }
        function populateVal(setting,val){
            $(document).find('input[name='+setting.name+']').val(val).data('value',val);
        }

        dxmSetting.settingsList.forEach(function(setting){
            // add placeholder settings
            renderSetting(setting);

            // get existing settings, if set
            XNAT.xhr.getJSON({
                url: rootUrl(setting.url + '?accept-not-found=true'),
                fail: function(e){
                    errorHandler(e,'Cannot get setting for '+setting.name);
                },
                success: function(data,textStatus,jqxhr){
                    // if a setting does not exist when this panel is loaded, initialize the setting by posting the default value
                    if (jqxhr.status === 204 || textStatus === 'no content') {
                        dxmSetting.postSetting(setting,setting.default);
                    }
                    populateVal(setting,parseResult(data || setting.default));
                }
            });
        });
    };

    var populateFooter = function(){
        var footer = $(document).find('#dxm-settings-panel').find('.panel-footer');
        footer.append(
            spawn('!',[
                spawn(
                    'button.primary.pull-right.submit-dxm-settings',
                    {onclick: XNAT.plugin.dxm.dxmSetting.saveChanges },
                    'Save Changes'
                ),
                spawn('div.clearfix.clear')
            ])
        );
    };

    dxmSetting.saveChanges = function(e){
        e.preventDefault();
        XNAT.plugin.dxm.dxmSetting.settingsList.forEach(function(setting){
            var settingChanged = false,
                settingInput = $(document).find('input[name='+setting.name+']');
            if (settingInput.val() !== settingInput.data('value')){
                settingChanged = true;
                XNAT.plugin.dxm.dxmSetting.postSetting(setting,settingInput.val());
            }
        });

        if (!settingChanged) {
            XNAT.ui.dialog.message('No changes to save.');
        }
    };

    dxmSetting.init = function(){
        populateFooter();
        populateSettings();
    };

    XNAT.plugin.dxm.dxmSetting.init();

}));