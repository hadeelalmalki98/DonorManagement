sap.ui.define([
  "sap/ui/core/mvc/Controller",
  "sap/ui/model/Filter",
  "sap/ui/model/FilterOperator",
  "sap/ui/model/json/JSONModel",
  "sap/m/MessageToast"
], function (
  Controller,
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

    // ✅ مهم: Controls داخل Fragment لازم نجيبهم كذا
    _byFragId: function (sLocalId) {
      var oView = this.getView();
      return oView.byId(sLocalId) || sap.ui.getCore().byId(oView.getId() + "--" + sLocalId);
    },

    _getDialogById: function (sLocalId) {
      return this._byFragId(sLocalId);
    },

    _getListBinding: function () {
      this._oList = this._oList || this.byId("donorList");
      this._oBinding = this._oBinding || (this._oList && this._oList.getBinding("items"));
      return this._oBinding;
    },

    _getEntitySetPathFromList: function () {
      var oB = this._getListBinding();
      var sPath = (oB && oB.getPath && oB.getPath()) || "/Donors";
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

      var sSetPath = this._getEntitySetPathFromList();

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

      var oDialog = oView.byId("createDonorDialog");
      if (!oDialog) {
        MessageToast.show("Create dialog not found");
        return;
      }

      oView.getModel("create").setData(this._getEmptyCreateData(), true);

      var oTabs = this._byFragId("createDonorTabs");
      if (oTabs && oTabs.setSelectedKey) {
        oTabs.setSelectedKey("BASIC");
      }

      oDialog.open();
    },

    onCloseCreateDialog: function () {
      var oDialog = this._getDialogById("createDonorDialog");
      if (oDialog) { oDialog.close(); }

      var oBinding = this._getListBinding();
      if (oBinding) {
        oBinding.refresh();
        this._scheduleShownCountUpdate();
      }
    },

    onSelectIndividual: function () {
      this.getView().getModel("create").setProperty("/donorType", "INDIVIDUAL");
    },

    onSelectCorporate: function () {
      this.getView().getModel("create").setProperty("/donorType", "CORPORATE");
    },

    /* ========= Phone by Country validation (NEW) ========= */

    onCreateCountryChange: function () {
      this._validatePhoneByCountry(true);
    },

    onPhoneLiveChange: function (oEvent) {
      var oInput = oEvent.getSource();
      var sValue = oInput.getValue() || "";

      // يمنع الحروف (يسمح فقط أرقام و +)
      var sClean = sValue.replace(/[^0-9+]/g, "");
      if (sClean !== sValue) {
        oInput.setValue(sClean);
      }

      // تحقق لطيف أثناء الكتابة (ما يزعج كثير)
      this._validatePhoneByCountry(false);
    },

    _validatePhoneByCountry: function (bHard) {
      var oPhone = this._byFragId("createPhone");
      var oCountry = this._byFragId("createCountry");
      if (!oPhone || !oCountry) { return true; }

      var sPhone = (oPhone.getValue() || "").trim();
      var sCountry = (oCountry.getSelectedKey && oCountry.getSelectedKey()) || "";

      // إذا فاضي.. خل required validation يتعامل معه
      if (!sPhone) {
        if (!bHard) {
          oPhone.setValueState("None");
          oPhone.setValueStateText("");
        }
        return true;
      }

      // قواعد أساسية (قدري تضيفين دول بسهولة)
      var mRules = {
        SA: { re: /^(?:\+9665\d{8}|05\d{8})$/, msg: "Saudi: +9665XXXXXXXX or 05XXXXXXXX" },
        AE: { re: /^(?:\+9715\d{8}|05\d{8})$/, msg: "UAE: +9715XXXXXXXX or 05XXXXXXXX" },
        QA: { re: /^(?:\+974)?\d{8}$/, msg: "Qatar: 8 digits (optional +974)" },
        KW: { re: /^(?:\+965)?\d{8}$/, msg: "Kuwait: 8 digits (optional +965)" },
        BH: { re: /^(?:\+973)?\d{8}$/, msg: "Bahrain: 8 digits (optional +973)" },
        OM: { re: /^(?:\+968)?\d{8}$/, msg: "Oman: 8 digits (optional +968)" },
        US: { re: /^(?:\+1)?\d{10}$/, msg: "US: 10 digits (optional +1)" },
        GB: { re: /^(?:\+44)?\d{10,11}$/, msg: "UK: 10–11 digits (optional +44)" }
      };

      var oRule = mRules[sCountry] || { re: /^\+?\d{8,15}$/, msg: "Enter a valid phone number" };

      if (!oRule.re.test(sPhone)) {
        oPhone.setValueState("Error");
        oPhone.setValueStateText(oRule.msg);
        return false;
      }

      oPhone.setValueState("None");
      oPhone.setValueStateText("");
      return true;
    },

    _validateCreateDonor: function () {
      var oView = this.getView();
      var bValid = true;

      // ✅ في الفراغمنت لازم _byFragId وليس oView.byId
      function setErr(ctrl, msg) {
        if (!ctrl || !ctrl.setValueState) { return; }
        ctrl.setValueState("Error");
        ctrl.setValueStateText(msg);
        bValid = false;
      }

      function clear(ctrl) {
        if (!ctrl || !ctrl.setValueState) { return; }
        ctrl.setValueState("None");
        ctrl.setValueStateText("");
      }

      var oFirst = this._byFragId("createFirstName");
      var oLast = this._byFragId("createLastName");
      var oEmail = this._byFragId("createEmail");
      var oPhone = this._byFragId("createPhone");
      var oCountry = this._byFragId("createCountry");

      [oFirst, oLast, oEmail, oPhone, oCountry].forEach(clear);

      var sFirst = (oFirst && oFirst.getValue && oFirst.getValue() || "").trim();
      var sLast = (oLast && oLast.getValue && oLast.getValue() || "").trim();
      var sEmail = (oEmail && oEmail.getValue && oEmail.getValue() || "").trim();
      var sPhone = (oPhone && oPhone.getValue && oPhone.getValue() || "").trim();
      var sCountry = (oCountry && oCountry.getSelectedKey && oCountry.getSelectedKey()) || "";

      if (!sFirst) setErr(oFirst, "First Name is required");
      if (!sLast) setErr(oLast, "Last Name is required");
      if (!sEmail) setErr(oEmail, "Email is required");
      if (!sPhone) setErr(oPhone, "Phone is required");
      if (!sCountry) setErr(oCountry, "Country is required");

      if (sEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sEmail)) {
        setErr(oEmail, "Enter a valid email");
      }

      // ✅ تحقق الجوال حسب الدولة (Hard عند الحفظ)
      if (!this._validatePhoneByCountry(true)) {
        bValid = false;
      }

      if (!bValid) {
        var oTabs = this._byFragId("createDonorTabs");
        if (oTabs && oTabs.setSelectedKey) {
          oTabs.setSelectedKey("BASIC");
        }
      }

      return bValid;
    },

    onCreateSaveDonor: function () {
      if (!this._validateCreateDonor()) {
        MessageToast.show("Please fix the highlighted fields");
        return;
      }

      var oViewModel = this.getView().getModel("view");
      var oCreate = this.getView().getModel("create").getData();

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
