import * as services from '../services/price'

export const getPrices = async (req, res) => {
    try {
        const response = await services.getPricesSerivce()
        return res.status(200).json(response)

    } catch (error) {
        return res.status(500).json({
            err: -1,
            msg: 'Failed at category controller: ' + error
        })
    }
}

export const getPriceCode = async (req, res) => {
    const { priceNumber } = req.query;
    
    try {
        const price = await db.Price.findOne({
            where: { value: priceNumber }, // Kiểm tra trong bảng Price
            raw: true,
        });

        if (!price) {
            return res.status(404).json({ err: 1, msg: 'Không tìm thấy mã giá trị tương ứng.' });
        }

        // Trả về priceCode
        return res.status(200).json({ err: 0, response: price });
    } catch (error) {
        return res.status(500).json({ err: 1, msg: 'Lỗi server' });
    }
};