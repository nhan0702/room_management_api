import * as services from '../services/area'

export const getAreas = async (req, res) => {
    try {
        const response = await services.getAreasSerivce()
        return res.status(200).json(response)

    } catch (error) {
        return res.status(500).json({
            err: -1,
            msg: 'Failed at category controller: ' + error
        })
    }
}

export const getAreaCode = async (req, res) => {
    const { areaNumber } = req.query;
    
    try {
        const area = await db.Area.findOne({
            where: { value: areaNumber }, // Kiểm tra trong bảng Area
            raw: true,
        });

        if (!area) {
            return res.status(404).json({ err: 1, msg: 'Không tìm thấy mã diện tích tương ứng.' });
        }

        // Trả về areaCode
        return res.status(200).json({ err: 0, response: area });
    } catch (error) {
        return res.status(500).json({ err: 1, msg: 'Lỗi server' });
    }
};