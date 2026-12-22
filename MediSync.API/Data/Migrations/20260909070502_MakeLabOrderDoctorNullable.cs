using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MediSync.API.Data.Migrations
{
    /// <inheritdoc />
    public partial class MakeLabOrderDoctorNullable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_LabOrders_Doctors_DoctorId",
                table: "LabOrders");

            migrationBuilder.AlterColumn<Guid>(
                name: "DoctorId",
                table: "LabOrders",
                type: "uuid",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uuid");

            migrationBuilder.AddForeignKey(
                name: "FK_LabOrders_Doctors_DoctorId",
                table: "LabOrders",
                column: "DoctorId",
                principalTable: "Doctors",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_LabOrders_Doctors_DoctorId",
                table: "LabOrders");

            migrationBuilder.AlterColumn<Guid>(
                name: "DoctorId",
                table: "LabOrders",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uuid",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_LabOrders_Doctors_DoctorId",
                table: "LabOrders",
                column: "DoctorId",
                principalTable: "Doctors",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
