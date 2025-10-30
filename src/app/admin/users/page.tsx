"use client"
import MyGrid from '@/components/MyGrid'
import UserTable from '@/components/UserTable';
import { Totaluser } from '@/components/TotalUsers';
import { TotalUsers } from '@/components/totaluserstest';
import { CreateUserForm } from '@/components/CreateUserDrawer';
export default function UserManagementPage() {
  return (
    <div className="flex flex-col gap-6">
      {/* ---- Top 4 Cards / Charts ---- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-primary-foreground p-1 rounded-xl">
          <TotalUsers/>
        </div>
        <div className="bg-primary-foreground p-4 rounded-xl shadow-sm">
  
        </div>
        <div className="bg-primary-foreground p-4 rounded-xl shadow-sm">
        
        </div>
        <div className="bg-primary-foreground p-4 rounded-xl shadow-sm">
      
        </div>
      </div>

      {/* ---- Full-Width Table Section ---- */}
      <div className="bg-primary-foreground p-6 rounded-xl shadow-sm col-span-full overflow-x-auto">
        {/* Example placeholder for AG Grid or any table */}
        {/* <div className="ag-theme-alpine w-full" style={{ height: 500 }}>
          <AgGridReact rowData={rowData} columnDefs={columnDefs} />
        </div> */}

  {/* User creation form (client component handles its own reload) */}

  {/* Users table */}
  <UserTable/>
      </div>
    </div>
  );
}
