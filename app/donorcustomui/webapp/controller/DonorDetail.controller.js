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

    _getMainModel: function () {
      var sName = this._getMainModelName();
      return sName ? this.getView().getModel(sName) : this.getView().getModel();
    },

    _getViewContext: function () {
      var sName = this._getMainModelName();
      return this.getView().getBindingContext(sName);
    },

    _safeDecode: function (s) {
      try { return decodeURIComponent(s); } catch (e) { return s; }
    },

    _toBool: function (v) {
      if (v === true || v === false) { return v; }
      if (v === 1 || v === "1") { return true; }
      if (v === 0 || v === "0") { return false; }

      if (typeof v === "string") {
        var s = v.trim().toLowerCase();
        return (s === "yes" || s === "y" || s === "true" || s === "on");
      }

      return !!v;
    },

    _refreshObject: function () {
      try {
        var sModelName = this._getMainModelName();
        var oBinding = this.getView().getElementBinding(sModelName);
        if (oBinding && oBinding.refresh) {
          oBinding.refresh(true);
        }
      } catch (ex) {
        // eslint-disable-next-line no-console
        console.warn("Refresh skipped:", ex);
      }
      this.getView().updateBindings(true);
    },

    /* ================= ROUTE MATCH + BIND CONTEXT ================= */

    _onMatched: function (oEvent) {
      var sArg = oEvent.getParameter("arguments") && oEvent.getParameter("arguments").ID;
      if (!sArg) { return; }

      var sId = this._safeDecode(sArg);

      if (sId.indexOf("/") !== -1) {
        MessageToast.show("Invalid donor ID");
        return;
      }

      var sModelName = this._getMainModelName();
      var sPath = "/Donor('" + encodeURIComponent(sId) + "')";

      this.getView().unbindElement();

      this.getView().bindElement({
        path: sPath,
        model: sModelName,
        parameters: {
          // ✅ أضفنا حقول AI هنا عشان تظهر بالواجهة
          "$select": "ID,name,email,phone,country,stateProvince,city,postalCode,address,donorType,isHNI,status," +
            "aiSummary,nextBestAction,nextBestActionReason,nextBestActionAt,sampleMessage"
        },
        events: {
          change: function () { this.getView().updateBindings(true); }.bind(this),
          dataReceived: function () { this.getView().updateBindings(true); }.bind(this)
        }
      });
    },

    /* ================= AI ACTIONS ================= */

    onGenerateAISummary: function () {
      var oCtx = this._getViewContext();
      if (!oCtx) {
        MessageToast.show("No context");
        return;
      }

      var oModel = this._getMainModel();
      try {
        // OData V4 bound action call
        var oAction = oModel.bindContext("deelSrv.GenerateDonorSummary(...)", oCtx);
        oAction.execute().then(function () {
          this._refreshObject();
          MessageToast.show("AI Summary generated ✅");
        }.bind(this)).catch(function (e) {
          // eslint-disable-next-line no-console
          console.error(e);
          MessageBox.error((e && e.message) ? e.message : "Generate AI failed ❌");
        });
      } catch (ex) {
        MessageBox.error(ex.message || String(ex));
      }
    },

    onRecommendNextBestAction: function () {
      var oCtx = this._getViewContext();
      if (!oCtx) {
        MessageToast.show("No context");
        return;
      }

      var oModel = this._getMainModel();
      try {
        var oAction = oModel.bindContext("deelSrv.RecommendNextBestAction(...)", oCtx);
        oAction.execute().then(function () {
          this._refreshObject();
          MessageToast.show("Recommendation generated ✅");
        }.bind(this)).catch(function (e) {
          // eslint-disable-next-line no-console
          console.error(e);
          MessageBox.error((e && e.message) ? e.message : "Recommend action failed ❌");
        });
      } catch (ex) {
        MessageBox.error(ex.message || String(ex));
      }
    },

    /* ================= NAV BACK ================= */

    onNavBack: function () {
      var oHistory = History.getInstance();
      var sPrev = oHistory.getPreviousHash();
      if (sPrev) {
        window.history.go(-1);
      } else {
        this.getOwnerComponent().getRouter().navTo("RouteDonorCustom", {}, true);
      }
    },

    /* ================= DELETE ================= */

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

    /* ================= EDIT ================= */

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

        country: oObj.country || "",
        stateProvince: oObj.stateProvince || "",
        city: oObj.city || "",
        postalCode: oObj.postalCode || "",
        address: oObj.address || "",

        donorType: sType,
        isHNI: this._toBool(oObj.isHNI),
        status: oObj.status || "Active"
      });

      var oView = this.getView();

      if (!this._pEditDialog) {
        this._pEditDialog = Fragment.load({
          id: oView.getId(),
          name: "com.deel.donor.donorcustomui.fragment.EditDonorDialog",
          controller: this
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      this._pEditDialog.then(function (oDialog) {
        oDialog.open();
      });
    },

    onEditCancel: function () {
      var oDialog = this.byId("editDonorDialog");
      if (oDialog) { oDialog.close(); }
    },

    onEditCloseDialog: function () {
      this.onEditCancel();
    },

    onEditSaveDonor: function () {
      this.onEditSave();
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

      oCtx.setProperty("country", oData.country);
      oCtx.setProperty("stateProvince", oData.stateProvince);
      oCtx.setProperty("city", oData.city);
      oCtx.setProperty("postalCode", oData.postalCode);
      oCtx.setProperty("address", oData.address);

      oCtx.setProperty("donorType", oData.donorType);
      oCtx.setProperty("isHNI", this._toBool(oData.isHNI));
      oCtx.setProperty("status", oData.status);

      var oModel = this._getMainModel();

      var p = Promise.resolve();
      if (oModel && oModel.submitBatch) {
        p = oModel.submitBatch("$auto");
      }

      p.then(function () {
        this.onEditCancel();
        this._refreshObject();
        MessageToast.show("Donor updated ✅");
      }.bind(this)).catch(function (e) {
        // eslint-disable-next-line no-console
        console.error(e);
        MessageBox.error((e && e.message) ? e.message : "Update failed ❌");
      });
    },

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
