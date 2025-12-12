sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"donorsmanagementapp/test/integration/pages/DonorList",
	"donorsmanagementapp/test/integration/pages/DonorObjectPage"
], function (JourneyRunner, DonorList, DonorObjectPage) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('donorsmanagementapp') + '/test/flpSandbox.html#donorsmanagementapp-tile',
        pages: {
			onTheDonorList: DonorList,
			onTheDonorObjectPage: DonorObjectPage
        },
        async: true
    });

    return runner;
});

