"use client";

import { useEffect, useRef, useState } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Toolbar } from "primereact/toolbar";
import { Toast } from "primereact/toast";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "@/components/Loading";
import { StockItem } from "@/types/stock.response.types";
import { Category } from "@/types/category.types";
import { deleteStock, getStock } from "@/lib/stock";
import { getCategories } from "@/lib/category";

export default function StockPanelPage() {
  const toast = useRef<Toast | null>(null);

  const [items, setItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [globalFilter, setGlobalFilter] = useState("");
  const [dialogVisible, setDialogVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchData(page, rows);
  }, [page, rows]);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchData(1, rows, searchTerm);
      setPage(1);
    }, 500);

    return () => clearTimeout(handler); // limpia el timeout si el user sigue tipeando
  }, [searchTerm]);

  const fetchData = async (page = 1, limit = 10, search = "") => {
    try {
      setLoading(true);
      const [stockData, categoryData] = await Promise.all([
        getStock(page, limit, search),
        getCategories(),
      ]);
      setItems(stockData.data);
      setTotalRecords(stockData.meta.total);
      setCategories(categoryData);
    } catch (err) {
      console.error(err);
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "No se pudieron cargar los datos",
        life: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const categoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  const openNew = () => {
    setEditingItem({
      id: 0,
      name: "",
      category: { id: 0, name: "" },
      categoryId: 0,
      supplier: "",
      price: "0",
      quantity: 0,
      sku: "",
      description: "",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setDialogVisible(true);
  };

  const openEdit = (row: StockItem) => {
    setEditingItem({ ...row });
    setDialogVisible(true);
  };

  const hideDialog = () => {
    setDialogVisible(false);
    setEditingItem(null);
  };

  const saveItem = () => {
    if (!editingItem) return;

    if (!editingItem.name.trim()) {
      toast.current?.show({
        severity: "warn",
        summary: "Validación",
        detail: "El nombre es obligatorio",
        life: 2500,
      });
      return;
    }

    if (editingItem.id) {
      setItems((prev) =>
        prev.map((it) => (it.id === editingItem.id ? editingItem : it))
      );
      toast.current?.show({
        severity: "success",
        summary: "Actualizado",
        detail: "Producto actualizado",
        life: 2000,
      });
    } else {
      const newItem: StockItem = {
        ...editingItem,
        id: Date.now(),
      };
      setItems((prev) => [newItem, ...prev]);
      toast.current?.show({
        severity: "success",
        summary: "Creado",
        detail: "Producto agregado",
        life: 2000,
      });
    }
    hideDialog();
  };

  const confirmDelete = (row: StockItem) => {
    confirmDialog({
      message: `¿Eliminar "${row.name}" del stock?`,
      header: "Confirmar eliminación",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      acceptLabel: "Eliminar",
      rejectLabel: "Cancelar",
      accept: async () => {
        try {
          setLoading(true);
          await deleteStock(row.id);
          toast.current?.show({
            severity: "success",
            summary: "Eliminado",
            detail: "Producto eliminado",
            life: 2000,
          });
          await fetchData(page, rows, searchTerm);
        } catch (err) {
          console.error(err);
          toast.current?.show({
            severity: "error",
            summary: "Error",
            detail: "No se pudo eliminar el producto",
            life: 3000,
          });
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const leftToolbar = (
    <div className="flex align-items-center gap-2">
      <Button label="Nuevo" icon="pi pi-plus" onClick={openNew} />
    </div>
  );

  const rightToolbar = (
    <span className="p-input-icon-left">
      <i className="pi pi-search ml-2" />
      <InputText
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Buscar"
        style={{ paddingLeft: "2rem" }}
      />
    </span>
  );

  const actionsBody = (row: StockItem) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        rounded
        text
        onClick={() => openEdit(row)}
        aria-label="Editar"
      />
      <Button
        icon="pi pi-trash"
        rounded
        text
        severity="danger"
        onClick={() => confirmDelete(row)}
        aria-label="Eliminar"
      />
    </div>
  );

  const header = (
    <Toolbar start={leftToolbar} end={rightToolbar} className="bg-white" />
  );

  return (
    <div className="grid">
      <Toast ref={toast} />
      <ConfirmDialog />

      <div className="col-12 bg-white">
        <div className="surface-card border-round shadow-1 p-3">
          <div className="flex align-items-center justify-content-between mb-3">
            <h2 className="m-0">Gestión de Stock</h2>
          </div>

          <DataTable
            value={loading ? [] : items}
            paginator
            lazy
            first={(page - 1) * rows}
            rows={rows}
            totalRecords={totalRecords}
            onPage={(e) => {
              const newPage = (e.page ?? 0) + 1;
              setPage(newPage);
              setRows(e.rows ?? 10);
              fetchData(newPage, e.rows ?? 10, globalFilter);
            }}
            header={header}
            emptyMessage={loading ? null : "Sin datos"}
            className="p-datatable-sm"
          >
            <Column field="name" header="Producto" sortable />
            <Column
              field="category.name"
              header="Categoría"
              sortable
              body={(row: StockItem) => row.category?.name}
            />
            <Column
              field="price"
              header="Precio"
              sortable
              body={(r: StockItem) =>
                `$ ${Number(r.price).toLocaleString("es-AR")}`
              }
            />
            <Column field="quantity" header="Cantidad" sortable />
            <Column
              header="Acciones"
              body={actionsBody}
              style={{ width: "8rem" }}
            />
          </DataTable>
        </div>
      </div>

      <Dialog
        header={editingItem?.id ? "Editar producto" : "Nuevo producto"}
        visible={dialogVisible}
        style={{ width: "32rem" }}
        modal
        onHide={hideDialog}
        footer={
          <div className="flex justify-content-end gap-2">
            <Button label="Cancelar" text onClick={hideDialog} />
            <Button label="Guardar" icon="pi pi-check" onClick={saveItem} />
          </div>
        }
      >
        {editingItem && (
          <div className="p-fluid pt-5">
            <div className="field mb-5">
              <span className="p-float-label">
                <InputText
                  id="name"
                  value={editingItem.name}
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  onChange={(e: any) =>
                    setEditingItem((prev) =>
                      prev ? { ...prev, name: e.target.value } : prev
                    )
                  }
                />
                <label htmlFor="name">Nombre</label>
              </span>
            </div>

            <div className="field mb-5">
              <span className="p-float-label">
                <Dropdown
                  id="category"
                  value={editingItem?.categoryId}
                  options={categoryOptions}
                  optionLabel="label"
                  optionValue="value"
                  onChange={(e) => {
                    const selectedValue = Number(e.value);
                    const selectedCategory = categories.find(
                      (c) => c.id === selectedValue
                    );
                    if (editingItem && selectedCategory) {
                      setEditingItem({
                        ...editingItem,
                        categoryId: selectedCategory.id,
                        category: selectedCategory,
                      });
                    }
                  }}
                />

                <label htmlFor="category">Categoría</label>
              </span>
            </div>

            <div className="grid">
              <div className="col-12 md:col-6">
                <div className="field">
                  <span className="p-float-label">
                    <InputNumber
                      id="price"
                      value={Number(editingItem.price)}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      onValueChange={(e: any) =>
                        setEditingItem((prev) =>
                          prev ? { ...prev, price: String(e.value ?? 0) } : prev
                        )
                      }
                      mode="currency"
                      currency="ARS"
                      locale="es-AR"
                    />
                    <label htmlFor="price">Precio</label>
                  </span>
                </div>
              </div>

              <div className="col-12 md:col-6">
                <div className="field">
                  <span className="p-float-label">
                    <InputNumber
                      id="quantity"
                      value={editingItem.quantity}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      onValueChange={(e: any) =>
                        setEditingItem((prev) =>
                          prev ? { ...prev, quantity: e.value ?? 0 } : prev
                        )
                      }
                      mode="decimal"
                      min={0}
                    />
                    <label htmlFor="quantity">Cantidad</label>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
