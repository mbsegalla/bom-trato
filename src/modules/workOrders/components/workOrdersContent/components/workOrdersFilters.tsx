import { ListStatusFilter } from '@/components/listStatusFilter';

import { workOrderStatusOptions } from '../../../constants/workOrder.constants';
import type { WorkOrderListStatus } from '../../../types/workOrder.types';

interface WorkOrdersFiltersProps {
  status: WorkOrderListStatus;
  onStatusChange: (status: WorkOrderListStatus) => void;
}

export function WorkOrdersFilters({ status, onStatusChange }: WorkOrdersFiltersProps) {
  return (
    <ListStatusFilter
      label="Status das ordens de serviço"
      options={workOrderStatusOptions}
      value={status}
      onChange={onStatusChange}
      className="border-y border-border py-3"
    />
  );
}
