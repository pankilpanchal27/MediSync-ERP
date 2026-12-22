using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MediSync.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddDepartmentLoginSettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsLoginEnabled",
                table: "Departments",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "SystemRole",
                table: "Departments",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsLoginEnabled",
                table: "Departments");

            migrationBuilder.DropColumn(
                name: "SystemRole",
                table: "Departments");
        }
    }
}
