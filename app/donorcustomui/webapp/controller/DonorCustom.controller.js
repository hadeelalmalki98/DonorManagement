sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/ui/core/Fragment",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (
  Controller,
  Filter,
  FilterOperator,
  Fragment,
  JSONModel,
  MessageToast
) {
  "use strict";

  return Controller.extend("com.deel.donor.donorcustomui.controller.DonorCustom", {

    onInit: function () {
      this._oList = this.byId("donorList");
      this._oBinding = this._oList && this._oList.getBinding("items");

      this.getView().setModel(new JSONModel({
        excelFileSelected: false
      }), "view");

      this.getView().setModel(new JSONModel({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        country: "",
        state: "",
        city: "",
        postalCode: "",
        address: "",
        donorType: "",
        hni: false,
        role: ""
      }), "create");
    },

    onAfterRendering: function () {
      if (!this._oBinding && this._oList) {
        this._oBinding = this._oList.getBinding("items");
      }
    },

    formatAvatarInitials: function (sName) {
      if (!sName) { return ""; }
      var aParts = sName.trim().split(/\s+/);
      if (aParts.length === 1) {
        return aParts[0].substring(0, 2).toUpperCase();
      }
      return (aParts[0].charAt(0) + aParts[1].charAt(0)).toUpperCase();
    },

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

      this._oBinding.filter(aFilters);
    },

    onSearchDonors: function () { this._applyFilters(); },
    onStatusChange: function () { this._applyFilters(); },

    /* =========================
       ✅ Helper (SAFE)
       ========================= */
    _getDialogById: function (sLocalId) {
      // 1) try normal byId (works when id is prefixed correctly)
      var oDlg = this.byId(sLocalId);
      if (oDlg) { return oDlg; }

      // 2) try global core lookup with prefixed view id
      var sPrefixed = this.getView().getId() + "--" + sLocalId;
      return sap.ui.getCore().byId(sPrefixed);
    },

    /* ================= CREATE DONOR ================= */

    // ✅ دعم الاسم القديم لو المنيو/الزر في الصفحة الأساسية يستدعيه
    onCreateDonorManually: function () {
      this.onCreateManual();
    },

    onCreateManual: function () {
      var oView = this.getView();

      if (!this._pCreateDlg) {
        this._pCreateDlg = Fragment.load({
          id: oView.getId(),
          name: "com.deel.donor.donorcustomui.fragment.CreateDonorDialog",
          controller: this
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      this._pCreateDlg.then(function (oDialog) {
        oView.getModel("create").setData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          country: "",
          state: "",
          city: "",
          postalCode: "",
          address: "",
          donorType: "",
          hni: false,
          role: ""
        }, true);

        oDialog.open();
      });
    },

    onCloseCreateDialog: function () {
      var oDialog = this._getDialogById("createDonorDialog");
      if (oDialog) { oDialog.close(); }
    },

    onCreateSaveDonor: function () {
      MessageToast.show("Create Donor (UI only)");
      this.onCloseCreateDialog();
    },

    onSelectDonorType: function (oEvent) {
      var oBtn = oEvent.getSource();
      var sType = "";

      (oBtn.getCustomData() || []).some(function (oCD) {
        if (oCD.getKey() === "donorType") {
          sType = oCD.getValue();
          return true;
        }
        return false;
      });

      this.getView().getModel("create").setProperty("/donorType", sType);
    },

    onCountryChange: function () {},
    onRoleChange: function () {},

    /* ================= IMPORT EXCEL ================= */

    // ✅ دعم الاسم القديم لو الزر القديم يناديه
    onImportDonorsExcel: function () {
      this.onImportFromExcel();
    },

    onImportFromExcel: function () {
      var oView = this.getView();

      if (!this._pImportDlg) {
        this._pImportDlg = Fragment.load({
          id: oView.getId(),
          name: "com.deel.donor.donorcustomui.fragment.ImportExcelDialog",
          controller: this
        }).then(function (oDialog) {
          oView.addDependent(oDialog);
          return oDialog;
        });
      }

      this._pImportDlg.then(function (oDialog) {
        oView.getModel("view").setProperty("/excelFileSelected", false);

        var oUploader = this.byId("excelUploader"); // هذا غالباً يشتغل بعد ما يفتح الديالوق
        if (oUploader && oUploader.setValue) {
          oUploader.setValue("");
        }

        oDialog.open();
      }.bind(this));
    },

    onCloseImportDialog: function () {
      // ✅ لا تعتمد على byId فقط
      var oDialog = this._getDialogById("importExcelDialog");
      if (oDialog) { oDialog.close(); }
    },

    onBrowseExcel: function () {
      var oUploader = this.byId("excelUploader") || sap.ui.getCore().byId(this.getView().getId() + "--excelUploader");
      if (oUploader && oUploader.openFileDialog) {
        oUploader.openFileDialog();
      }
    },

    onExcelFileChange: function (oEvent) {
      var aFiles = oEvent.getParameter("files") || [];
      this.getView().getModel("view").setProperty("/excelFileSelected", aFiles.length > 0);

      if (aFiles[0]) {
        MessageToast.show("Selected: " + aFiles[0].name);
      }
    },

    onImportExcel: function () {
      MessageToast.show("Import (UI only)");
      this.onCloseImportDialog();
    }

  });
});