import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { adminApi, categoryApi } from '../../api/axiosConfig';
import { FaPlus, FaEdit, FaTrash, FaEye, FaSearch, FaFilter, FaToggleOn, FaToggleOff, FaFileExcel, FaUndo, FaTimes, FaExclamationTriangle, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import FallbackImage from '../../components/common/FallbackImage';
import { formatTourCode } from '../../utils/contractDispatch';

const AdminTours = () => {
  const [tours, setTours] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [deleteModalTour, setDeleteModalTour] = useState(null);
  const [mapModalTour, setMapModalTour] = useState(null);
  const navigate = useNavigate();

  // Tải danh sách tour và danh mục
  const fetchToursAndCats = async () => {
    try {
      const [toursRes, catsRes] = await Promise.all([
        adminApi.getTours(),
        categoryApi.getAll()
      ]);
      setTours(toursRes.data || []);
      setCategories(catsRes.data || []);
    } catch (error) {
      setTours([]);
      setCategories([]);
      toast.error(error.response?.data?.message || 'Không tải được danh sách tour từ máy chủ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchToursAndCats();
  }, []);

  // Cập nhật trạng thái mở bán (ACTIVE <-> INACTIVE) dùng chung cho Soft-Delete, Restore và Toggle
  const updateTourStatus = async (tour, newStatus) => {
    try {
      await adminApi.updateTour(tour.id, {
        categoryId: parseInt(tour.categoryId || tour.category?.id || tour.category?.categoryId || 1),
        name: tour.name || tour.tourName || 'Tour Du Lịch',
        description: tour.description || '',
        price: parseFloat(tour.price || 1000000),
        originalPrice: tour.originalPrice ? parseFloat(tour.originalPrice) : null,
        duration: parseInt(tour.duration) || 1,
        departureLocation: tour.departureLocation || 'TP. Hồ Chí Minh',
        vehicle: tour.vehicle || 'Xe du lịch cao cấp',
        hotelStar: parseInt(tour.hotelStar) || 3,
        badge: tour.badge || null,
        highlights: tour.highlights || null,
        itinerary: tour.itinerary || null,
        inclusions: tour.inclusions || null,
        exclusions: tour.exclusions || null,
        imageUrl: tour.imageUrl || '',
        availableSeats: Number.isFinite(Number(tour.availableSeats)) && Number(tour.availableSeats) >= 0 ? Number(tour.availableSeats) : 0,
        startDate: tour.startDate || null,
        endDate: tour.endDate || null,
        status: newStatus,
        rating: parseFloat(tour.rating) || 5.0
      });

      setTours(prev => prev.map(t => (t.id === tour.id || t.tourId === tour.id) ? { ...t, status: newStatus } : t));
      toast.success(newStatus === 'ACTIVE' 
        ? 'Đã khôi phục tour sang trạng thái Đang mở bán' 
        : 'Đã chuyển tour sang trạng thái Tạm ẩn');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi cập nhật trạng thái tour');
      return false;
    }
  };

  // Bật / tắt nhanh trạng thái mở bán của tour
  const handleToggleStatus = async (tour) => {
    const newStatus = tour.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    await updateTourStatus(tour, newStatus);
  };

  // Khôi phục tour từ trạng thái Tạm ẩn về Đang mở bán
  const handleRestore = async (tour) => {
    await updateTourStatus(tour, 'ACTIVE');
  };

  // Xóa tour: Chuyển sang Tạm ẩn (Soft-delete) nếu tour đang ACTIVE, hoặc khôi phục/xóa nếu tour INACTIVE
  const handleDelete = async (idOrTour) => {
    const tour = typeof idOrTour === 'object' && idOrTour !== null
      ? idOrTour 
      : tours.find(t => t.id === idOrTour) || { id: idOrTour };

    if (!tour.status || tour.status === 'ACTIVE') {
      setDeleteModalTour(tour);
    } else {
      // Tour is already INACTIVE: give option to restore or permanently delete
      const confirmRestore = window.confirm(`Tour "${tour.name || tour.tourName || tour.id}" hiện đang Tạm ẩn.\n\nBạn có muốn KHÔI PHỤC tour này sang "Đang mở bán" không?`);
      if (confirmRestore) {
        await handleRestore(tour);
      }
    }
  };

  // Xác nhận Soft-Delete từ Modal
  const confirmSoftDelete = async () => {
    if (!deleteModalTour) return;
    await updateTourStatus(deleteModalTour, 'INACTIVE');
    setDeleteModalTour(null);
  };

  // Xóa vĩnh viễn (Hard delete bảo toàn adminApi.deleteTour)
  const handlePermanentDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa vĩnh viễn tour này khỏi hệ thống?')) {
      try {
        await adminApi.deleteTour(id);
        toast.success('Đã xóa vĩnh viễn tour thành công');
        fetchToursAndCats();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Không thể xóa tour đang có trong đơn hàng');
      }
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  // Lọc dữ liệu tìm kiếm
  const filteredTours = tours.filter(t => {
    const matchesKeyword = !searchKeyword.trim() || 
      (t.name || t.tourName || '').toLowerCase().includes(searchKeyword.toLowerCase()) ||
      (t.departureLocation || '').toLowerCase().includes(searchKeyword.toLowerCase());
    
    const matchesCategory = filterCategory === 'ALL' || 
      String(t.categoryId) === String(filterCategory) ||
      (t.category && String(t.category.id || t.category.categoryId) === String(filterCategory));
    const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus;

    return matchesKeyword && matchesCategory && matchesStatus;
  });

  const activeCount = tours.filter(t => t.status === 'ACTIVE').length;
  const inactiveCount = tours.filter(t => t.status === 'INACTIVE').length;

  const [exporting, setExporting] = useState(false);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await adminApi.exportToursCsv();
      const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `danh_sach_tour_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Xuất file Excel CSV danh sách tour thành công!');
    } catch {
      // Client-side fallback export
      try {
        const BOM = '\uFEFF';
        let csvContent = BOM + 'Mã Tour,Tên Tour,Danh Mục,Giá Bán,Giá Gốc,Số Chỗ,Thời Lượng,Điểm Khởi Hành,Trạng Thái\n';
        tours.forEach(t => {
          const id = t.id || '';
          const name = `"${(t.name || t.tourName || '').replace(/"/g, '""')}"`;
          const cat = `"${(t.category?.name || t.categoryName || 'Du lịch').replace(/"/g, '""')}"`;
          const price = t.price || 0;
          const origPrice = t.originalPrice || price;
          const seats = t.availableSeats || 0;
          const dur = t.duration || 1;
          const dep = `"${(t.departureLocation || '').replace(/"/g, '""')}"`;
          const st = t.status || 'ACTIVE';
          csvContent += `${id},${name},${cat},${price},${origPrice},${seats},${dur},${dep},${st}\n`;
        });
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `danh_sach_tour_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        toast.success('Xuất file Excel CSV danh sách tour thành công!');
      } catch (err) {
        toast.error('Lỗi xuất file: ' + err.message);
      }
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-page">
      {/* Header */}
      <div className="content-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: '#1e293b' }}>Quản Lý Tour Du Lịch</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
            Tổng cộng {tours.length} tour ({activeCount} đang mở bán · {inactiveCount} tạm ẩn)
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            type="button"
            className="btn btn-outline"
            onClick={handleExportCsv}
            disabled={exporting || tours.length === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.88rem',
              borderColor: '#059669',
              color: '#059669',
              background: '#ffffff'
            }}
            title="Xuất file CSV danh sách tour mở được trên Excel"
          >
            <FaFileExcel /> {exporting ? 'Đang xuất...' : 'Xuất Excel / CSV'}
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/admin/tours/new')} 
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '8px' }}
          >
            <FaPlus /> Thêm Tour Mới
          </button>
        </div>
      </div>

      {/* Status Filter Tabs (Feature 7: Soft-Delete & Restore Quick Filter) */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setFilterStatus('ALL')}
          style={{
            padding: '9px 18px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 600,
            border: filterStatus === 'ALL' ? '2px solid #0284c7' : '1px solid #e2e8f0',
            background: filterStatus === 'ALL' ? '#f0f9ff' : '#ffffff',
            color: filterStatus === 'ALL' ? '#0369a1' : '#64748b',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <span>Tất cả</span>
          <span style={{
            background: filterStatus === 'ALL' ? '#0284c7' : '#e2e8f0',
            color: filterStatus === 'ALL' ? '#ffffff' : '#475569',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 700
          }}>
            {tours.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('ACTIVE')}
          style={{
            padding: '9px 18px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 600,
            border: filterStatus === 'ACTIVE' ? '2px solid #16a34a' : '1px solid #e2e8f0',
            background: filterStatus === 'ACTIVE' ? '#f0fdf4' : '#ffffff',
            color: filterStatus === 'ACTIVE' ? '#15803d' : '#64748b',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <span>Đang mở bán</span>
          <span style={{
            background: filterStatus === 'ACTIVE' ? '#16a34a' : '#dcfce7',
            color: filterStatus === 'ACTIVE' ? '#ffffff' : '#15803d',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 700
          }}>
            {activeCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilterStatus('INACTIVE')}
          style={{
            padding: '9px 18px',
            borderRadius: '10px',
            fontSize: '0.88rem',
            fontWeight: 600,
            border: filterStatus === 'INACTIVE' ? '2px solid #d97706' : '1px solid #e2e8f0',
            background: filterStatus === 'INACTIVE' ? '#fffbeb' : '#ffffff',
            color: filterStatus === 'INACTIVE' ? '#b45309' : '#64748b',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            transition: 'all 0.15s ease'
          }}
        >
          <span>Tạm ẩn</span>
          <span style={{
            background: filterStatus === 'INACTIVE' ? '#d97706' : '#fef3c7',
            color: filterStatus === 'INACTIVE' ? '#ffffff' : '#92400e',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 700
          }}>
            {inactiveCount}
          </span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        background: '#fff',
        borderRadius: '12px',
        padding: '16px',
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 14px', flex: 1, minWidth: '240px' }}>
          <FaSearch style={{ color: '#94a3b8', marginRight: '10px' }} />
          <input 
            type="text" 
            placeholder="Tìm theo tên tour, nơi khởi hành..." 
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.9rem', color: '#1e293b' }}
          />
        </div>

        {/* Category filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Danh mục:</span>
          <select 
            value={filterCategory} 
            onChange={(e) => setFilterCategory(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#334155', background: '#fff' }}
          >
            <option value="ALL">Tất cả danh mục</option>
            {categories.map(c => (
              <option key={c.id || c.categoryId} value={c.id || c.categoryId}>{c.name || c.categoryName}</option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Trạng thái:</span>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.85rem', color: '#334155', background: '#fff' }}
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ACTIVE">Đang mở bán</option>
            <option value="INACTIVE">Tạm ẩn</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="admin-card" style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <div className="card-body p-0">
          <div className="admin-table-container" style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
            <table className="admin-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Mã</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Hình ảnh</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Tên Tour</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Danh mục</th>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Giá Tour</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Chỗ còn</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Trạng thái</th>
                  <th style={{ padding: '12px 16px', textAlign: 'center', fontWeight: 600, color: '#475569', fontSize: '0.85rem' }}>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredTours.map(tour => {
                  const isActive = tour.status === 'ACTIVE';
                  return (
                    <tr key={tour.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: '#0369a1', fontFamily: 'monospace', fontSize: '0.84rem' }}>{formatTourCode(tour)}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <FallbackImage
                          src={tour.imageUrl}
                          alt={tour.name} 
                          style={{ width: '64px', height: '46px', objectFit: 'cover', borderRadius: '6px' }} 
                        />
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: '#0f172a', maxWidth: '280px' }}>
                        <div>{tour.name || tour.tourName}</div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 400 }}>Khởi hành: {tour.departureLocation} · {tour.duration} ngày</div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 500 }}>
                          {tour.categoryName || tour.category?.name || categories.find(c => String(c.id || c.categoryId) === String(tour.categoryId))?.name || 'Tất cả'}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: '#e8400c' }}>
                        {formatPrice(tour.price)}
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'center', color: '#334155', fontWeight: 600 }}>
                        {tour.availableSeats} chỗ
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <button 
                          onClick={() => handleToggleStatus(tour)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            border: 'none',
                            cursor: 'pointer',
                            background: isActive ? '#dcfce7' : '#fee2e2',
                            color: isActive ? '#15803d' : '#b91c1c'
                          }}
                          title={isActive ? 'Bấm để chuyển sang Tạm ẩn' : 'Bấm để khôi phục Đang mở bán'}
                        >
                          {isActive ? <FaToggleOn size={16} /> : <FaToggleOff size={16} />}
                          {isActive ? 'Đang mở bán' : 'Tạm ẩn'}
                        </button>
                      </td>
                      <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button 
                            style={{ background: '#f0f9ff', color: '#0284c7', border: 'none', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} 
                            title="Xem vị trí trên Google Maps" 
                            onClick={() => setMapModalTour(tour)}
                          >
                            <FaMapMarkerAlt size={13} />
                          </button>
                          <button 
                            style={{ background: '#f1f5f9', color: '#0ea5e9', border: 'none', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} 
                            title="Xem trên web" 
                            onClick={() => navigate(`/tours/${tour.id}`)}
                          >
                            <FaEye size={13} />
                          </button>
                          <button 
                            style={{ background: '#e0f2fe', color: '#0284c7', border: 'none', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} 
                            title="Chỉnh sửa" 
                            onClick={() => navigate(`/admin/tours/${tour.id}/edit`)}
                          >
                            <FaEdit size={13} />
                          </button>
                          {isActive ? (
                            <button 
                              style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} 
                              title="Tạm ẩn tour (Soft-delete)" 
                              onClick={() => handleDelete(tour)}
                            >
                              <FaTrash size={13} />
                            </button>
                          ) : (
                            <button 
                              style={{ background: '#dcfce7', color: '#15803d', border: 'none', width: '32px', height: '32px', borderRadius: '6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }} 
                              title="Khôi phục mở bán" 
                              onClick={() => handleRestore(tour)}
                            >
                              <FaUndo size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredTours.length === 0 && (
              <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                Không tìm thấy tour nào phù hợp với bộ lọc hiện tại.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal Xác Nhận Xóa / Tạm Ẩn Tour (Soft-Delete Guardrail) */}
      {deleteModalTour && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(4px)',
          zIndex: 1050,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '16px'
        }}>
          <div style={{
            backgroundColor: '#fff',
            padding: '28px',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '520px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: '#fee2e2', color: '#dc2626',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <FaExclamationTriangle size={18} />
                </div>
                <h3 style={{ margin: 0, fontWeight: 700, color: '#0f172a', fontSize: '1.2rem' }}>
                  Xác Nhận Xóa / Tạm Ẩn Tour
                </h3>
              </div>
              <button 
                onClick={() => setDeleteModalTour(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                <FaTimes />
              </button>
            </div>

            <div style={{ marginBottom: '20px', color: '#475569', fontSize: '0.92rem', lineHeight: 1.6 }}>
              <p style={{ margin: '0 0 12px' }}>
                Bạn đang thực hiện thao tác xóa tour: <strong style={{ color: '#0f172a' }}>{deleteModalTour.name || deleteModalTour.tourName}</strong> (Mã #{deleteModalTour.id})
              </p>
              <div style={{
                background: '#f8fafc',
                borderLeft: '4px solid #0284c7',
                padding: '12px 14px',
                borderRadius: '0 8px 8px 0',
                fontSize: '0.86rem',
                color: '#334155'
              }}>
                <strong>Chính sách bảo toàn dữ liệu (Soft-delete):</strong>
                <p style={{ margin: '4px 0 0' }}>
                  Tour sẽ được chuyển sang trạng thái <strong>Tạm ẩn (INACTIVE)</strong>, lập tức ngừng nhận khách mới trên toàn hệ thống nhưng vẫn bảo toàn 100% lịch sử đơn hàng và doanh thu đã phát sinh. Quản trị viên có thể dễ dàng khôi phục lại bất kỳ lúc nào.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setDeleteModalTour(null)}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer'
                }}
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                onClick={confirmSoftDelete}
                style={{
                  padding: '9px 18px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <FaTrash size={13} /> Chuyển Sang Tạm Ẩn (Soft-Delete)
              </button>
            </div>
          </div>
        </div>
      )}

      {mapModalTour && createPortal(
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300, padding: '16px' }}
          onClick={() => setMapModalTour(null)}
        >
          <div
            style={{ background: '#fff', borderRadius: '16px', maxWidth: '720px', width: '100%', padding: '20px', boxShadow: '0 20px 45px rgba(15,23,42,0.25)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                📍 Bản đồ Google Maps — {formatTourCode(mapModalTour)} ({mapModalTour.name || mapModalTour.tourName})
              </h3>
              <button type="button" onClick={() => setMapModalTour(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
            </div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #cbd5e1', height: '340px' }}>
              <iframe
                title={`Bản đồ ${mapModalTour.name || 'Tour'}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent((mapModalTour.name || '').split('-')[0] || mapModalTour.departureLocation || 'Việt Nam')}&t=&z=11&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default AdminTours;
