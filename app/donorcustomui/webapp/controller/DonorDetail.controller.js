sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/routing/History",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageBox",
  "sap/m/MessageToast"
], function (Controller, History, Fragment, JSONModel, MessageBox, MessageToast) {
  "use strict";

  return Controller.extend("com.deel.donor.donorcustomui.controller.DonorDetail", {

    onInit: function () {
      this.getView().setModel(new JSONModel({
        edit: {
          name: "",
          email: "",
          phone: "",

          // ✅ Location (aligned with CDS)
          country: "",
          stateProvince: "",
          city: "",
          postalCode: "",
          address: "",

          donorType: "Individual",
          isHNI: false,
          status: "Active"
        }
      }), "vm");

      this.getOwnerComponent()
        .getRouter()
        .getRoute("RouteDonorDetail")
        .attachPatternMatched(this._onMatched, this);
    },

    /* ================= HELPERS ================= */

    _getMainModelName: function () {
      return this.getView().getModel("donor") ? "donor" : undefined;
    },

    _getViewContext: function () {
      return this.getView().getBindingContext(this._getMainModelName());
    },

    /* ================= ROUTE MATCH + BIND CONTEXT ================= */

    _onMatched: function (oEvent) {
      var sArg = oEvent.getParameter("arguments") && oEvent.getParameter("arguments").ID;
      if (!sArg) { return; }

      var sDecoded;
      try { sDecoded = decodeURIComponent(sArg); } catch (e) { sDecoded = sArg; }

      var sModelName = this._getMainModelName();

      var sPath = (sDecoded && sDecoded.charAt(0) === "/")
        ? sDecoded
        : "/Donors('" + encodeURIComponent(sDecoded) + "')"; // ✅ عدلي Donors إذا اسم الـ entity مختلف

      this.getView().unbindElement();

      this.getView().bindElement({
        path: sPath,
        model: sModelName,
        parameters: {
          "$select": "name,email,phone,country,stateProvince,city,postalCode,address,donorType,isHNI,status"
        },
        events: {
          dataRequested: function () {
            // eslint-disable-next-line no-console
            console.log("DETAIL dataRequested. Path:", sPath);
          },
          dataReceived: function () {
            var oCtx = this._getViewContext();
            // eslint-disable-next-line no-console
            console.log("DETAIL CONTEXT PATH:", oCtx && oCtx.getPath && oCtx.getPath());
            // eslint-disable-next-line no-console
            console.log("DETAIL OBJECT:", oCtx && oCtx.getObject && oCtx.getObject());

            this.getView().updateBindings(true);
            this.getView().getModel("vm").refresh(true);
          }.bind(this),
          change: function () {
            this.getView().updateBindings(true);
          }.bind(this)
        }
      });
    },

    onNavBack: function () {
      var oHistory = History.getInstance();
      var sPrev = oHistory.getPreviousHash();
      if (sPrev) {
        window.history.go(-1);
      } else {
        this.getOwnerComponent().getRouter().navTo("RouteDonorCustom", {}, true);
      }
    },

    /* ================= DELETE (Backend) ================= */

    onDeleteDonor: function () {
      var oCtx = this._getViewContext();
      if (!oCtx) {
        MessageToast.show("No context");
        return;
      }

      MessageBox.confirm("Are you sure you want to delete this donor?", {
        actions: ["Delete", "Cancel"],
        emphasizedAction: "Delete",
        onClose: function (sAction) {
          if (sAction !== "Delete") { return; }

          oCtx.delete().then(function () {
            MessageToast.show("Donor deleted ✅");
            this.getOwnerComponent().getRouter().navTo("RouteDonorCustom", {}, true);
          }.bind(this)).catch(function (e) {
            // eslint-disable-next-line no-console
            console.error(e);
            MessageBox.error("Delete failed ❌");
          });
        }.bind(this)
      });
    },

    /* ================= EDIT (Dialog + PATCH) ================= */

    onEditDonor: function () {
      var oCtx = this._getViewContext();
      if (!oCtx) {
        MessageToast.show("No context");
        return;
      }

      var oObj = (oCtx.getObject && oCtx.getObject()) || {};

      var sType = oObj.donorType || "Individual";
      if (sType !== "Individual" && sType !== "Corporate") {
        sType = "Individual";
      }

      this.getView().getModel("vm").setProperty("/edit", {
        name: oObj.name || "",
        email: oObj.email || "",
        phone: oObj.phone || "",

        // ✅ Location
        country: oObj.country || "",
        stateProvince: oObj.stateProvince || "",
        city: oObj.city || "",
        postalCode: oObj.postalCode || "",
        address: oObj.address || "",

        donorType: sType,
        isHNI: !!(oObj.isHNI),
        status: oObj.status || "Active"
      });

      if (!this._pEditDialog) {
        this._pEditDialog = Fragment.load({
          id: this.getView().getId(),
          definition:
            '<core:FragmentDefinition xmlns="sap.m" xmlns:core="sap.ui.core">' +
              '<Dialog id="editDonorDialog" title="Edit Donor" contentWidth="62rem" draggable="true" resizable="false" verticalScrolling="true" horizontalScrolling="false">' +
                '<VBox class="sapUiSmallMargin" width="100%">' +

                  '<Label text="Full Name"/>' +
                  '<Input value="{vm>/edit/name}" />' +

                  '<Label text="Email"/>' +
                  '<Input value="{vm>/edit/email}" type="Email" />' +

                  '<Label text="Phone"/>' +
                  '<Input value="{vm>/edit/phone}" />' +

                  '<Title text="Location" level="H4" class="sapUiSmallMarginTop"/>' +

                  '<Label text="Country"/>' +
                  '<Input value="{vm>/edit/country}" />' +

                  '<Label text="State / Province"/>' +
                  '<Input value="{vm>/edit/stateProvince}" />' +

                  '<Label text="City"/>' +
                  '<Input value="{vm>/edit/city}" />' +

                  '<Label text="Postal Code"/>' +
                  '<Input value="{vm>/edit/postalCode}" />' +

                  '<Label text="Address"/>' +
                  '<Input value="{vm>/edit/address}" />' +

                  '<Label text="Donor Type" class="sapUiSmallMarginTop"/>' +

                  '<HBox width="100%" justifyContent="SpaceBetween" class="sapUiSmallMarginTop">' +

                    '<GenericTile header="Individual" subheader="Personal donor" class="dmTypeTile" press=".onSelectIndividual">' +
                      '<tileContent><TileContent><content>' +
                        '<VBox alignItems="Center" class="sapUiSmallMarginTop">' +
                          '<Avatar icon="sap-icon://person-placeholder" displaySize="M" backgroundColor="Accent6" />' +
                          '<RadioButton groupName="editDonorType" selected="{= ${vm>/edit/donorType} === \'Individual\' }" />' +
                        '</VBox>' +
                      '</content></TileContent></tileContent>' +
                    '</GenericTile>' +

                    '<GenericTile header="Corporate" subheader="Business entity" class="dmTypeTile" press=".onSelectCorporate">' +
                      '<tileContent><TileContent><content>' +
                        '<VBox alignItems="Center" class="sapUiSmallMarginTop">' +
                          '<Avatar icon="sap-icon://building" displaySize="M" backgroundColor="Accent6" />' +
                          '<RadioButton groupName="editDonorType" selected="{= ${vm>/edit/donorType} === \'Corporate\' }" />' +
                        '</VBox>' +
                      '</content></TileContent></tileContent>' +
                    '</GenericTile>' +

                  '</HBox>' +

                  '<HBox class="sapUiSmallMarginTop" alignItems="Center" justifyContent="SpaceBetween">' +
                    '<Label text="HNI"/>' +
                    '<Switch state="{vm>/edit/isHNI}" />' +
                  '</HBox>' +

                  '<Label text="Status" class="sapUiSmallMarginTop"/>' +
                  '<Select selectedKey="{vm>/edit/status}">' +
                    '<items>' +
                      '<core:Item key="Active" text="Active"/>' +
                      '<core:Item key="Inactive" text="Inactive"/>' +
                    '</items>' +
                  '</Select>' +

                '</VBox>' +
                '<beginButton>' +
                  '<Button text="Save" type="Emphasized" press=".onEditSave"/>' +
                '</beginButton>' +
                '<endButton>' +
                  '<Button text="Cancel" press=".onEditCancel"/>' +
                '</endButton>' +
              '</Dialog>' +
            '</core:FragmentDefinition>',
          controller: this
        }).then(function (oDialog) {
          this.getView().addDependent(oDialog);
          return oDialog;
        }.bind(this));
      }

      this._pEditDialog.then(function (oDialog) {
        oDialog.open();
      });
    },

    onSelectIndividual: function () {
      this.getView().getModel("vm").setProperty("/edit/donorType", "Individual");
    },

    onSelectCorporate: function () {
      this.getView().getModel("vm").setProperty("/edit/donorType", "Corporate");
    },

    onEditCancel: function () {
      var oDialog = this.byId("editDonorDialog");
      if (oDialog) { oDialog.close(); }
    },

    onEditSave: function () {
      var oCtx = this._getViewContext();
      if (!oCtx) {
        MessageToast.show("No context");
        return;
      }

      var oData = this.getView().getModel("vm").getProperty("/edit") || {};

      if (!oData.email || !oData.phone) {
        MessageToast.show("Email and Phone are required");
        return;
      }

      oCtx.setProperty("name", oData.name);
      oCtx.setProperty("email", oData.email);
      oCtx.setProperty("phone", oData.phone);

      // ✅ save location fields
      oCtx.setProperty("country", oData.country);
      oCtx.setProperty("stateProvince", oData.stateProvince);
      oCtx.setProperty("city", oData.city);
      oCtx.setProperty("postalCode", oData.postalCode);
      oCtx.setProperty("address", oData.address);

      oCtx.setProperty("donorType", oData.donorType);
      oCtx.setProperty("isHNI", !!oData.isHNI);
      oCtx.setProperty("status", oData.status);

      var sModelName = this._getMainModelName();
      var oModel = sModelName ? this.getView().getModel(sModelName) : this.getView().getModel();

      var pSubmit = (oModel && oModel.submitBatch) ? oModel.submitBatch("$$auto") : Promise.resolve();

      Promise.resolve(pSubmit).then(function () {
        MessageToast.show("Donor updated ✅");
        this.onEditCancel();
      }.bind(this)).catch(function (e) {
        // eslint-disable-next-line no-console
        console.error(e);
        MessageBox.error("Update failed ❌");
      });
    },

    /* ================= FORMATTERS ================= */

    formatAvatarInitials: function (name, email) {
      var n = (name || "").trim();
      if (n) {
        var p = n.split(/\s+/);
        if (p.length >= 2) { return (p[0][0] + p[1][0]).toUpperCase(); }
        return p[0].substring(0, 2).toUpperCase();
      }
      if (email) { return String(email).substring(0, 2).toUpperCase(); }
      return "";
    }

  });
});
