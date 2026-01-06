class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    const document = new this.model(data);
    return await document.save();
  }

  async findById(id) {
    return await this.model.findById(id);
  }

  async findAll() {
    return await this.model.find();
  }

  async findAllWithFilters(filters = {}, limit = 100, skip = 0) {
    return await this.model.find(filters).skip(skip).limit(limit);
  }

  async countWithFilters(filters = {}) {
    return await this.model.countDocuments(filters);
  }

  async updateById(id, data) {
    return await this.model.findByIdAndUpdate(id, data, { new: true });
  }

  async deleteById(id) {
    return await this.model.findByIdAndDelete(id);
  }
}

module.exports = BaseRepository;