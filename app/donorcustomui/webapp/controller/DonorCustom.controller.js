sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/Fragment",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (
  Controller,
  Fragment,
  Filter,
  FilterOperator,
  JSONModel,
  MessageToast
) {
  "use strict";

  return Controller.extend("com.deel.donor.donorcustomui.controller.DonorCustom", {

    onInit: function () {
      this.getView().setModel(new JSONModel({
        excelFileSelected: false,
        totalCount: 0,
        activeCount: 0,
        shownCount: 0,
        saving: false
      }), "view");

      this.getView().setModel(new JSONModel(this._getEmptyCreateData()), "create");
    },

    onAfterRendering: function () {
      this._oList = this.byId("donorList");
      this._oBinding = this._oList && this._oList.getBinding("items");

      if (this._oBinding && !this._bCountsAttached) {
        this._bCountsAttached = true;

        if (this._oBinding.attachChange) {
          this._oBinding.attachChange(this._updateShownCount.bind(this));
        }
        if (this._oBinding.attachDataReceived) {
          this._oBinding.attachDataReceived(this._updateShownCount.bind(this));
        }
        this._scheduleShownCountUpdate();
      }

      this._updateAllCounts();
    },

    /* ================= HELPERS ================= */

    _getMainModel: function () {
      return this.getView().getModel(); // default model (OData V4)
    },

    _getEmptyCreateData: function () {
      return {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        country: "",
        stateProvince: "",
        city: "",
        postalCode: "",
        address: "",
        donorType: "",
        hni: false
      };
    },

    _getDialogById: function (sLocalId) {
      return this.byId(sLocalId) || sap.ui.getCore().byId(this.getView().getId() + "--" + sLocalId);
    },

    _getListBinding: function () {
      this._oList = this._oList || this.byId("donorList");
      this._oBinding = this._oBinding || (this._oList && this._oList.getBinding("items"));
      return this._oBinding;
    },

    _getEntitySetPathFromList: function () {
      var oB = this._getListBinding();
      var sPath = (oB && oB.getPath && oB.getPath()) || "/Donors";
      // sPath يكون مثل "/Donors" أو "/Donor" حسب الميتاداتا
      return sPath;
    },

    /* ================= FORMATTERS ================= */

    formatDisplayName: function (name, email) {
      var n = (name || "").trim();
      if (n) { return n; }
      if (email) { return String(email).split("@")[0]; }
      return "";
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
    },

    /* ================= NAVIGATION ================= */

    onDonorItemPress: function (oEvent) {
      var oItem = oEvent.getParameter && oEvent.getParameter("listItem");
      var oCtx = oItem && oItem.getBindingContext && oItem.getBindingContext();
      var sId = oCtx && oCtx.getProperty && oCtx.getProperty("ID");

      if (!sId) {
        MessageToast.show("Donor ID not found");
        return;
      }

      this.getOwnerComponent().getRouter().navTo("RouteDonorDetail", { ID: sId });
    },

    /* ================= FILTERS ================= */

    onSearchDonors: function () { this._applyFilters(); },
    onStatusChange: function () { this._applyFilters(); },

    _applyFilters: function () {
      var oBinding = this._getListBinding();
      if (!oBinding) { return; }

      var sQuery = (this.byId("searchField") && this.byId("searchField").getValue()) || "";
      var sStatusKey = (this.byId("statusSelect") && this.byId("statusSelect").getSelectedKey()) || "ALL";

      var aFilters = [];

      if (sQuery) {
        aFilters.push(new Filter({
          filters: [
            new Filter("name", FilterOperator.Contains, sQuery),
            new Filter("email", FilterOperator.Contains, sQuery),
            new Filter("phone", FilterOperator.Contains, sQuery)
          ],
          and: false
        }));
      }

      if (sStatusKey === "ACTIVE") {
        aFilters.push(new Filter("status", FilterOperator.EQ, "Active"));
      } else if (sStatusKey === "INACTIVE") {
        aFilters.push(new Filter("status", FilterOperator.EQ, "Inactive"));
      }

      oBinding.filter(aFilters, "Application");
      this._scheduleShownCountUpdate();
    },

    /* ================= COUNTS ================= */

    _scheduleShownCountUpdate: function () {
      clearTimeout(this._tShown);
      this._tShown = setTimeout(function () {
        this._updateShownCount();
      }.bind(this), 150);
    },

    _updateShownCount: function () {
      try {
        var oBinding = this._getListBinding();
        if (!oBinding) { return; }

        var iShown = oBinding.getLength();
        if (iShown < 0) {
          this._scheduleShownCountUpdate();
          return;
        }
        this.getView().getModel("view").setProperty("/shownCount", iShown);
      } catch (e) { /* ignore */ }
    },

    _updateAllCounts: function () {
      var oModel = this._getMainModel();
      var oViewModel = this.getView().getModel("view");
      if (!oModel || !oModel.bindContext) { return; }

      var sSetPath = this._getEntitySetPathFromList(); // "/Donors" أو "/Donor"

      oModel.bindContext(sSetPath + "/$count").requestObject().then(function (v) {
        oViewModel.setProperty("/totalCount", Number(v) || 0);
      }).catch(function () { });

      var sActiveCountPath = sSetPath + "/$count?$filter=" + encodeURIComponent("status eq 'Active'");
      oModel.bindContext(sActiveCountPath).requestObject().then(function (v) {
        oViewModel.setProperty("/activeCount", Number(v) || 0);
      }).catch(function () { });
    },

    /* ================= CREATE DONOR ================= */

    onCreateDonorManually: function () {
      var oView = this.getView();

      if (!this._pDialog) {
        this._pDialog = Fragment.load({
          id: oView.getId(),
          name: "com.deel.donor.donorcustomui.fragment.CreateDonorDialog",
          controller: this
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      this._pDialog.then(function (oDialog) {
        oView.getModel("create").setData(this._getEmptyCreateData(), true);
        oDialog.open();
      }.bind(this));
    },

    onCloseCreateDialog: function () {
      var oDialog = this._getDialogById("createDonorDialog");
      if (oDialog) { oDialog.close(); }

      // ينظّف أي "صفوف مؤقتة" لو فيه create انعمل وما اكتمل
      var oBinding = this._getListBinding();
      if (oBinding) {
        oBinding.refresh();
        this._scheduleShownCountUpdate();
      }
    },

    onCountryChange: function () {
      // binding يكفي
    },

    // ✅ FIX: يقرأ donorType سواء من VBox أو من RadioButton (يطلع للأب)
    onSelectDonorType: function (oEvent) {
      var oSrc = oEvent.getSource();
      var sType = "";

      // 1) لو الحدث جاي من VBox
      if (oSrc && oSrc.data) {
        sType = oSrc.data("donorType") || "";
      }

      // 2) لو الحدث جاي من RadioButton: اطلع للأب لين تلقى donorType
      if (!sType && oSrc && oSrc.getParent) {
        var oP = oSrc.getParent();
        while (oP && oP.getParent && !sType) {
          if (oP.data) { sType = oP.data("donorType") || ""; }
          oP = oP.getParent();
        }
      }

      if (!sType) {
        MessageToast.show("Could not detect Donor Type");
        return;
      }

      this.getView().getModel("create").setProperty("/donorType", sType);
    },

    // ✅ FIX: لا submitBatch("$$auto") — نخلي created() هو الحكم ثم نقفل الديالوق
    onCreateSaveDonor: function () {
      var oViewModel = this.getView().getModel("view");
      var oCreate = this.getView().getModel("create").getData();

      if (!oCreate.email || !oCreate.phone) {
        MessageToast.show("Email and Phone are required");
        return;
      }
      if (!oCreate.donorType) {
        MessageToast.show("Please select Donor Type");
        return;
      }

      var sName = ((oCreate.firstName || "") + " " + (oCreate.lastName || "")).trim();
      if (!sName) { sName = String(oCreate.email).split("@")[0]; }

      var oBinding = this._getListBinding();
      if (!oBinding || !oBinding.create) {
        MessageToast.show("List is not bound to OData V4");
        return;
      }

      // منع الضغط مرتين
      if (oViewModel.getProperty("/saving")) { return; }
      oViewModel.setProperty("/saving", true);

      var oContext = oBinding.create({
        name: sName,
        email: oCreate.email,
        phone: oCreate.phone,
        country: oCreate.country,
        stateProvince: oCreate.stateProvince,
        city: oCreate.city,
        postalCode: oCreate.postalCode,
        address: oCreate.address,
        donorType: oCreate.donorType,
        isHNI: !!oCreate.hni,
        status: "Active"
      });

      oContext.created().then(function () {
        MessageToast.show("Saved ✅");

        this.onCloseCreateDialog();
        this.getView().getModel("create").setData(this._getEmptyCreateData(), true);

        oBinding.refresh();
        this._updateAllCounts();
        this._scheduleShownCountUpdate();
      }.bind(this)).catch(function (e) {
        MessageToast.show("Save failed ❌");
        // eslint-disable-next-line no-console
        console.error(e);
      }).finally(function () {
        oViewModel.setProperty("/saving", false);
      });
    },

    onImportDonorsExcel: function () {
      MessageToast.show("Import Excel – UI only");
    }

  });
});
