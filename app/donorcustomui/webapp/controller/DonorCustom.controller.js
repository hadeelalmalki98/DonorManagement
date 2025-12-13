sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/core/Core",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (
  Controller,
  Core,
  Filter,
  FilterOperator,
  Fragment,
  JSONModel,
  MessageToast
) {
  "use strict";

  return Controller.extend("com.deel.donor.donorcustomui.controller.DonorCustom", {

    onInit: function () {
      // view model
      this.getView().setModel(new JSONModel({
        excelFileSelected: false,
        totalCount: 0,
        activeCount: 0,
        shownCount: 0
      }), "view");

      // create model (✅ updated with new location fields)
      this.getView().setModel(new JSONModel({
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
      }), "create");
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

    _getMainModelName: function () {
      return this.getView().getModel("donor") ? "donor" : undefined;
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
      var sModelName = this._getMainModelName();

      var oListItem = oEvent.getParameter && oEvent.getParameter("listItem");
      var oCtx = oListItem && oListItem.getBindingContext && oListItem.getBindingContext(sModelName);

      if (!oCtx) {
        var oTarget = (oEvent.getSource && oEvent.getSource()) ||
          (Core && Core.getCurrentControl && Core.getCurrentControl());

        var oWalk = oTarget;
        while (oWalk && !oCtx) {
          if (oWalk.getBindingContext) {
            oCtx = oWalk.getBindingContext(sModelName);
          }
          oWalk = oWalk.getParent && oWalk.getParent();
        }
      }

      if (!oCtx) {
        MessageToast.show("No context found on row");
        return;
      }

      var sPath = oCtx.getPath && oCtx.getPath();
      if (!sPath) {
        MessageToast.show("No path found");
        return;
      }

      this.getOwnerComponent().getRouter().navTo("RouteDonorDetail", {
        ID: encodeURIComponent(sPath)
      });
    },

    /* ================= FILTERS ================= */

    onSearchDonors: function () { this._applyFilters(); },
    onStatusChange: function () { this._applyFilters(); },

    _applyFilters: function () {
      if (!this._oBinding) {
        this._oList = this.byId("donorList");
        this._oBinding = this._oList && this._oList.getBinding("items");
      }
      if (!this._oBinding) { return; }

      var sQuery = (this.byId("searchField") && this.byId("searchField").getValue()) || "";
      var sStatusKey = (this.byId("statusSelect") && this.byId("statusSelect").getSelectedKey()) || "ALL";

      var aFilters = [];

      if (sQuery) {
        aFilters.push(new Filter({
          filters: [
            new Filter("name",  FilterOperator.Contains, sQuery),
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

      this._oBinding.filter(aFilters, "Application");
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
        if (!this._oBinding) { return; }

        var iShown = this._oBinding.getLength();
        if (iShown < 0) {
          this._scheduleShownCountUpdate();
          return;
        }

        this.getView().getModel("view").setProperty("/shownCount", iShown);
      } catch (e) {
        // ignore
      }
    },

    _updateAllCounts: function () {
      var sModelName = this._getMainModelName();
      var oModel = sModelName ? this.getView().getModel(sModelName) : this.getView().getModel();
      var oViewModel = this.getView().getModel("view");
      if (!oModel || !oModel.bindContext) { return; }

      oModel.bindContext("/Donor/$count").requestObject().then(function (v) {
        oViewModel.setProperty("/totalCount", Number(v) || 0);
      }).catch(function () {});

      var sActiveCountPath = "/Donor/$count?$filter=" + encodeURIComponent("status eq 'Active'");
      oModel.bindContext(sActiveCountPath).requestObject().then(function (v) {
        oViewModel.setProperty("/activeCount", Number(v) || 0);
      }).catch(function () {});
    },

    /* ================= DIALOG HELPERS ================= */

    _getDialogById: function (sLocalId) {
      return this.byId(sLocalId) || sap.ui.getCore().byId(this.getView().getId() + "--" + sLocalId);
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
        // ✅ reset create model including new location fields
        oView.getModel("create").setData({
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
        }, true);

        oDialog.open();
      });
    },

    onCloseCreateDialog: function () {
      var oDialog = this._getDialogById("createDonorDialog");
      if (oDialog) { oDialog.close(); }
    },

    onCreateSaveDonor: function () {
      var oCreate = this.getView().getModel("create").getData();

      if (!oCreate.email || !oCreate.phone) {
        MessageToast.show("Email and Phone are required");
        return;
      }

      var sName = ((oCreate.firstName || "") + " " + (oCreate.lastName || "")).trim();
      if (!sName) { sName = String(oCreate.email).split("@")[0]; }

      var oList = this.byId("donorList");
      var oBinding = oList && oList.getBinding("items");
      if (!oBinding || !oBinding.create) {
        MessageToast.show("List is not bound to OData V4");
        return;
      }

      // ✅ create donor including new location fields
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

        var oSF = this.byId("searchField");
        if (oSF) { oSF.setValue(""); }
        var oSS = this.byId("statusSelect");
        if (oSS) { oSS.setSelectedKey("ALL"); }

        var p;
        if (oBinding.requestRefresh) {
          p = oBinding.requestRefresh();
        } else if (oBinding.refresh) {
          oBinding.refresh();
          p = Promise.resolve();
        } else {
          p = Promise.resolve();
        }

        Promise.resolve(p).then(function () {
          this._updateAllCounts();
          this._scheduleShownCountUpdate();
        }.bind(this));

      }.bind(this)).catch(function (e) {
        MessageToast.show("Backend error ❌");
        // eslint-disable-next-line no-console
        console.error(e);
      });
    },

    onImportDonorsExcel: function () {
      MessageToast.show("Import Excel – UI only");
    }

  });
});
